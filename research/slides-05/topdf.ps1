param($src,$dst)
$pp = New-Object -ComObject PowerPoint.Application
$p = $pp.Presentations.Open($src, $true, $false, $false)
$p.SaveAs($dst, 32)
$p.Close(); $pp.Quit()
