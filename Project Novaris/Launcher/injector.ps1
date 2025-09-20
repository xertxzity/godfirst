# DLL Injector for Project Novaris
# This PowerShell script performs actual DLL injection using Windows APIs

param(
    [Parameter(Mandatory=$true)]
    [int]$ProcessId,

    [Parameter(Mandatory=$true)]
    [string]$DllPath
)

# Add C# code for DLL injection
Add-Type -TypeDefinition @"
using System;
using System.Diagnostics;
using System.Runtime.InteropServices;

public class DllInjector
{
    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern IntPtr OpenProcess(uint dwDesiredAccess, bool bInheritHandle, uint dwProcessId);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern IntPtr VirtualAllocEx(IntPtr hProcess, IntPtr lpAddress, uint dwSize, uint flAllocationType, uint flProtect);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool WriteProcessMemory(IntPtr hProcess, IntPtr lpBaseAddress, byte[] lpBuffer, uint nSize, out UIntPtr lpNumberOfBytesWritten);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern IntPtr CreateRemoteThread(IntPtr hProcess, IntPtr lpThreadAttributes, uint dwStackSize, IntPtr lpStartAddress, IntPtr lpParameter, uint dwCreationFlags, out uint lpThreadId);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern uint WaitForSingleObject(IntPtr hHandle, uint dwMilliseconds);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool VirtualFreeEx(IntPtr hProcess, IntPtr lpAddress, uint dwSize, uint dwFreeType);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool CloseHandle(IntPtr hObject);

    [DllImport("kernel32.dll", CharSet = CharSet.Ansi)]
    private static extern IntPtr GetProcAddress(IntPtr hModule, string lpProcName);

    [DllImport("kernel32.dll", CharSet = CharSet.Auto)]
    private static extern IntPtr GetModuleHandle(string lpModuleName);

    private const uint PROCESS_ALL_ACCESS = 0x001F0FFF;
    private const uint MEM_COMMIT = 0x1000;
    private const uint MEM_RESERVE = 0x2000;
    private const uint PAGE_READWRITE = 0x04;
    private const uint MEM_RELEASE = 0x8000;
    private const uint INFINITE = 0xFFFFFFFF;

    public static bool InjectDll(int processId, string dllPath)
    {
        IntPtr hProcess = IntPtr.Zero;
        IntPtr allocMem = IntPtr.Zero;
        IntPtr hThread = IntPtr.Zero;

        try
        {
            // Open the target process
            hProcess = OpenProcess(PROCESS_ALL_ACCESS, false, (uint)processId);
            if (hProcess == IntPtr.Zero)
            {
                throw new Exception("Failed to open process. Error: " + Marshal.GetLastWin32Error());
            }

            // Allocate memory in the target process for the DLL path
            allocMem = VirtualAllocEx(hProcess, IntPtr.Zero, (uint)(dllPath.Length + 1), MEM_COMMIT | MEM_RESERVE, PAGE_READWRITE);
            if (allocMem == IntPtr.Zero)
            {
                throw new Exception("Failed to allocate memory. Error: " + Marshal.GetLastWin32Error());
            }

            // Write the DLL path to the allocated memory
            byte[] dllPathBytes = System.Text.Encoding.ASCII.GetBytes(dllPath);
            UIntPtr bytesWritten;
            if (!WriteProcessMemory(hProcess, allocMem, dllPathBytes, (uint)dllPathBytes.Length, out bytesWritten))
            {
                throw new Exception("Failed to write to process memory. Error: " + Marshal.GetLastWin32Error());
            }

            // Get the address of LoadLibraryA
            IntPtr loadLibraryAddr = GetProcAddress(GetModuleHandle("kernel32.dll"), "LoadLibraryA");
            if (loadLibraryAddr == IntPtr.Zero)
            {
                throw new Exception("Failed to get LoadLibraryA address. Error: " + Marshal.GetLastWin32Error());
            }

            // Create a remote thread that calls LoadLibraryA with our DLL path
            uint threadId;
            hThread = CreateRemoteThread(hProcess, IntPtr.Zero, 0, loadLibraryAddr, allocMem, 0, out threadId);
            if (hThread == IntPtr.Zero)
            {
                throw new Exception("Failed to create remote thread. Error: " + Marshal.GetLastWin32Error());
            }

            // Wait for the thread to complete
            uint waitResult = WaitForSingleObject(hThread, 5000); // 5 second timeout
            if (waitResult != 0) // WAIT_OBJECT_0
            {
                throw new Exception("Remote thread did not complete successfully. Wait result: " + waitResult);
            }

            return true;
        }
        catch (Exception ex)
        {
            Console.WriteLine("DLL Injection failed: " + ex.Message);
            return false;
        }
        finally
        {
            // Clean up
            if (allocMem != IntPtr.Zero && hProcess != IntPtr.Zero)
            {
                VirtualFreeEx(hProcess, allocMem, 0, MEM_RELEASE);
            }
            if (hThread != IntPtr.Zero)
            {
                CloseHandle(hThread);
            }
            if (hProcess != IntPtr.Zero)
            {
                CloseHandle(hProcess);
            }
        }
    }
}
"@

# Main injection logic
try {
    Write-Host "Attempting to inject DLL: $DllPath into process $ProcessId"

    # Check if DLL exists
    if (!(Test-Path $DllPath)) {
        throw "DLL file not found: $DllPath"
    }

    # Check if process exists
    $process = Get-Process -Id $ProcessId -ErrorAction SilentlyContinue
    if (!$process) {
        throw "Process with ID $ProcessId not found"
    }

    Write-Host "Process found: $($process.Name) (PID: $ProcessId)"

    # Perform the injection
    $result = [DllInjector]::InjectDll($ProcessId, $DllPath)

    if ($result) {
        Write-Host "DLL injection successful!"
        exit 0
    } else {
        Write-Host "DLL injection failed!"
        exit 1
    }
}
catch {
    Write-Host "Error: $($_.Exception.Message)"
    exit 1
}
