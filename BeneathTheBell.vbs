Option Explicit

Dim fileSystem, shell, shellApp
Dim appFolder, indexPath, fileUrl, browserPath
Dim programFiles, programFilesX86, localAppData
Dim candidates, candidate

Set fileSystem = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")

appFolder = fileSystem.GetParentFolderName(WScript.ScriptFullName)
indexPath = fileSystem.BuildPath(appFolder, "index.html")

If Not fileSystem.FileExists(indexPath) Then
  MsgBox "Could not find index.html beside this launcher.", vbCritical, "Beneath the Bell"
  WScript.Quit 1
End If

fileUrl = Replace(indexPath, "\", "/")
fileUrl = Replace(fileUrl, "%", "%25")
fileUrl = Replace(fileUrl, " ", "%20")
fileUrl = Replace(fileUrl, "#", "%23")
fileUrl = Replace(fileUrl, "?", "%3F")
If Left(indexPath, 2) = "\\" Then
  fileUrl = "file:" & fileUrl
Else
  fileUrl = "file:///" & fileUrl
End If

programFiles = shell.ExpandEnvironmentStrings("%ProgramFiles%")
programFilesX86 = shell.ExpandEnvironmentStrings("%ProgramFiles(x86)%")
localAppData = shell.ExpandEnvironmentStrings("%LOCALAPPDATA%")
candidates = Array( _
  fileSystem.BuildPath(programFilesX86, "Microsoft\Edge\Application\msedge.exe"), _
  fileSystem.BuildPath(programFiles, "Microsoft\Edge\Application\msedge.exe"), _
  fileSystem.BuildPath(localAppData, "Microsoft\Edge\Application\msedge.exe"), _
  fileSystem.BuildPath(programFilesX86, "Google\Chrome\Application\chrome.exe"), _
  fileSystem.BuildPath(programFiles, "Google\Chrome\Application\chrome.exe"), _
  fileSystem.BuildPath(localAppData, "Google\Chrome\Application\chrome.exe") _
)

browserPath = ""
For Each candidate In candidates
  If fileSystem.FileExists(candidate) Then
    browserPath = candidate
    Exit For
  End If
Next

If Len(browserPath) > 0 Then
  shell.Run """" & browserPath & """ --app=""" & fileUrl & """", 1, False
Else
  Set shellApp = CreateObject("Shell.Application")
  shellApp.ShellExecute indexPath, "", appFolder, "open", 1
End If
