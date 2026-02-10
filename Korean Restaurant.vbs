Set WshShell = CreateObject("WScript.Shell")
WshShell.Run "cmd.exe /c kas-restaurant.bat", 0, False
Set WshShell = Nothing