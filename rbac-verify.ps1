$ErrorActionPreference = 'Stop'

function Invoke-Test {
  param(
    [string]$Method,
    [string]$Url,
    [string]$Token,
    [object]$Body
  )

  $headers = @{}
  if ($Token) { $headers['Authorization'] = "Bearer $Token" }
  if ($Body -ne $null) { $headers['Content-Type'] = 'application/json' }

  try {
    $jsonBody = $null
    if ($Body -ne $null) { $jsonBody = ($Body | ConvertTo-Json -Depth 8) }

    $resp = Invoke-WebRequest -UseBasicParsing -Method $Method -Uri $Url -Headers $headers -Body $jsonBody
    return [pscustomobject]@{
      method = $Method
      path = $Url.Replace('http://localhost:3000', '')
      status = [int]$resp.StatusCode
      ok = $true
      body = $resp.Content
    }
  }
  catch {
    $statusCode = 0
    $content = ''

    if ($_.Exception.Response) {
      $statusCode = [int]$_.Exception.Response.StatusCode.value__
      $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
      $content = $reader.ReadToEnd()
      $reader.Close()
    }
    else {
      $content = $_.Exception.Message
    }

    return [pscustomobject]@{
      method = $Method
      path = $Url.Replace('http://localhost:3000', '')
      status = $statusCode
      ok = $false
      body = $content
    }
  }
}

function Login-Token {
  param([string]$Email, [string]$Password)

  $resp = Invoke-WebRequest -UseBasicParsing -Method POST -Uri 'http://localhost:3000/api/auth/login' -ContentType 'application/json' -Body (@{ email = $Email; password = $Password } | ConvertTo-Json)
  $parsed = $resp.Content | ConvertFrom-Json
  return $parsed.token
}

$viewerToken = Login-Token -Email 'viewer@example.com' -Password 'Password123!'
$analystToken = Login-Token -Email 'analyst@example.com' -Password 'Password123!'
$adminToken = Login-Token -Email 'admin@example.com' -Password 'Password123!'

$recordsResp = Invoke-Test -Method GET -Url 'http://localhost:3000/api/records?page=1&limit=1' -Token $adminToken -Body $null
$recordId = $null
if ($recordsResp.status -eq 200) {
  $parsed = $recordsResp.body | ConvertFrom-Json
  if ($parsed.data.Count -gt 0) { $recordId = $parsed.data[0].id }
}
if (-not $recordId) { throw 'Could not find record id for update/delete RBAC checks.' }

$testBody = @{
  amount = 123.45
  type = 'expense'
  category = 'RBAC Test'
  date = '2026-04-05'
  notes = 'rbac verification'
}

$tests = @()

$tests += [pscustomobject]@{ role = 'viewer'; expected = 'allow';  result = (Invoke-Test -Method GET -Url 'http://localhost:3000/api/records?page=1&limit=5' -Token $viewerToken -Body $null) }
$tests += [pscustomobject]@{ role = 'viewer'; expected = 'deny';   result = (Invoke-Test -Method POST -Url 'http://localhost:3000/api/records' -Token $viewerToken -Body $testBody) }
$tests += [pscustomobject]@{ role = 'viewer'; expected = 'deny';   result = (Invoke-Test -Method PUT -Url "http://localhost:3000/api/records/$recordId" -Token $viewerToken -Body $testBody) }
$tests += [pscustomobject]@{ role = 'viewer'; expected = 'deny';   result = (Invoke-Test -Method DELETE -Url "http://localhost:3000/api/records/$recordId" -Token $viewerToken -Body $null) }
$tests += [pscustomobject]@{ role = 'viewer'; expected = 'deny';   result = (Invoke-Test -Method GET -Url 'http://localhost:3000/api/users' -Token $viewerToken -Body $null) }
$tests += [pscustomobject]@{ role = 'viewer'; expected = 'allow';  result = (Invoke-Test -Method GET -Url 'http://localhost:3000/api/dashboard/summary' -Token $viewerToken -Body $null) }
$tests += [pscustomobject]@{ role = 'viewer'; expected = 'deny';   result = (Invoke-Test -Method GET -Url 'http://localhost:3000/api/dashboard/categories' -Token $viewerToken -Body $null) }
$tests += [pscustomobject]@{ role = 'viewer'; expected = 'deny';   result = (Invoke-Test -Method GET -Url 'http://localhost:3000/api/dashboard/trends' -Token $viewerToken -Body $null) }
$tests += [pscustomobject]@{ role = 'viewer'; expected = 'allow';  result = (Invoke-Test -Method GET -Url 'http://localhost:3000/api/dashboard/recent' -Token $viewerToken -Body $null) }

$tests += [pscustomobject]@{ role = 'analyst'; expected = 'allow'; result = (Invoke-Test -Method GET -Url 'http://localhost:3000/api/records?page=1&limit=5' -Token $analystToken -Body $null) }
$tests += [pscustomobject]@{ role = 'analyst'; expected = 'allow'; result = (Invoke-Test -Method POST -Url 'http://localhost:3000/api/records' -Token $analystToken -Body $testBody) }
$tests += [pscustomobject]@{ role = 'analyst'; expected = 'allow'; result = (Invoke-Test -Method PUT -Url "http://localhost:3000/api/records/$recordId" -Token $analystToken -Body $testBody) }
$tests += [pscustomobject]@{ role = 'analyst'; expected = 'deny';  result = (Invoke-Test -Method DELETE -Url "http://localhost:3000/api/records/$recordId" -Token $analystToken -Body $null) }
$tests += [pscustomobject]@{ role = 'analyst'; expected = 'deny';  result = (Invoke-Test -Method GET -Url 'http://localhost:3000/api/users' -Token $analystToken -Body $null) }
$tests += [pscustomobject]@{ role = 'analyst'; expected = 'allow'; result = (Invoke-Test -Method GET -Url 'http://localhost:3000/api/dashboard/summary' -Token $analystToken -Body $null) }
$tests += [pscustomobject]@{ role = 'analyst'; expected = 'allow'; result = (Invoke-Test -Method GET -Url 'http://localhost:3000/api/dashboard/categories' -Token $analystToken -Body $null) }
$tests += [pscustomobject]@{ role = 'analyst'; expected = 'allow'; result = (Invoke-Test -Method GET -Url 'http://localhost:3000/api/dashboard/trends' -Token $analystToken -Body $null) }
$tests += [pscustomobject]@{ role = 'analyst'; expected = 'allow'; result = (Invoke-Test -Method GET -Url 'http://localhost:3000/api/dashboard/recent' -Token $analystToken -Body $null) }

$tests += [pscustomobject]@{ role = 'admin'; expected = 'allow'; result = (Invoke-Test -Method GET -Url 'http://localhost:3000/api/records?page=1&limit=5' -Token $adminToken -Body $null) }
$tests += [pscustomobject]@{ role = 'admin'; expected = 'allow'; result = (Invoke-Test -Method POST -Url 'http://localhost:3000/api/records' -Token $adminToken -Body $testBody) }
$tests += [pscustomobject]@{ role = 'admin'; expected = 'allow'; result = (Invoke-Test -Method PUT -Url "http://localhost:3000/api/records/$recordId" -Token $adminToken -Body $testBody) }
$tests += [pscustomobject]@{ role = 'admin'; expected = 'allow'; result = (Invoke-Test -Method DELETE -Url "http://localhost:3000/api/records/$recordId" -Token $adminToken -Body $null) }
$tests += [pscustomobject]@{ role = 'admin'; expected = 'allow'; result = (Invoke-Test -Method GET -Url 'http://localhost:3000/api/users' -Token $adminToken -Body $null) }
$tests += [pscustomobject]@{ role = 'admin'; expected = 'allow'; result = (Invoke-Test -Method GET -Url 'http://localhost:3000/api/dashboard/summary' -Token $adminToken -Body $null) }
$tests += [pscustomobject]@{ role = 'admin'; expected = 'allow'; result = (Invoke-Test -Method GET -Url 'http://localhost:3000/api/dashboard/categories' -Token $adminToken -Body $null) }
$tests += [pscustomobject]@{ role = 'admin'; expected = 'allow'; result = (Invoke-Test -Method GET -Url 'http://localhost:3000/api/dashboard/trends' -Token $adminToken -Body $null) }
$tests += [pscustomobject]@{ role = 'admin'; expected = 'allow'; result = (Invoke-Test -Method GET -Url 'http://localhost:3000/api/dashboard/recent' -Token $adminToken -Body $null) }

$mapped = $tests | ForEach-Object {
  $isAllowedStatus = $_.result.status -ge 200 -and $_.result.status -lt 300
  $expectedAllowed = $_.expected -eq 'allow'
  [pscustomobject]@{
    role = $_.role
    method = $_.result.method
    path = $_.result.path
    status = $_.result.status
    expected = $_.expected
    pass = ($isAllowedStatus -eq $expectedAllowed)
    body = $_.result.body
  }
}

$summary = [pscustomobject]@{
  total = $mapped.Count
  passed = ($mapped | Where-Object { $_.pass }).Count
  failed = ($mapped | Where-Object { -not $_.pass }).Count
}

[pscustomobject]@{
  summary = $summary
  results = $mapped
} | ConvertTo-Json -Depth 8
