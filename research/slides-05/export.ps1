param($src,$dst)
$pp = New-Object -ComObject PowerPoint.Application
$p = $pp.Presentations.Open($src, $true, $false, $false)
$i=1; foreach($s in $p.Slides){ $s.Export("$dst\s$i.png","PNG",1280,720); $i++ }
$p.Close(); $pp.Quit()
