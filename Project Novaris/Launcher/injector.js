// DLL Injector for Project Novaris
// This is a basic DLL injector for the Paradise.dll

const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

class DLLInjector {
    constructor() {
        this.dllPath = 'A:\\Paradise-master\\Paradise-master\\x64\\Release\\Paradise.dll';
    }

    /**
     * Inject DLL into a process
     * @param {number} processId - The process ID to inject into
     * @param {string} dllPath - Path to the DLL file (optional)
     */
    async inject(processId, dllPath = null) {
        const targetDll = dllPath || this.dllPath;

        try {
            // Check if DLL exists
            if (!fs.existsSync(targetDll)) {
                throw new Error(`DLL not found: ${targetDll}`);
            }

            console.log(`Attempting to inject DLL: ${targetDll} into process ${processId}`);

            // For Windows, we can use a simple injector approach
            // Note: This requires administrative privileges and proper setup
            const injectorCommand = this.buildInjectorCommand(processId, targetDll);

            return new Promise((resolve, reject) => {
                exec(injectorCommand, { timeout: 10000 }, (error, stdout, stderr) => {
                    console.log('Injection stdout:', stdout);

                    if (stderr) {
                        console.warn('Injection stderr:', stderr);
                    }

                    // Check if injection was successful by looking for success message
                    if (stdout.includes('DLL injection successful!')) {
                        console.log('DLL injection confirmed successful');
                        resolve({
                            success: true,
                            message: 'DLL injected successfully',
                            processId: processId,
                            dllPath: targetDll,
                            output: stdout.trim()
                        });
                    } else if (error) {
                        console.error('Injection command failed:', error);
                        reject(new Error(`Injection failed: ${error.message}\nOutput: ${stdout}\nErrors: ${stderr}`));
                    } else {
                        console.warn('Injection completed but success not confirmed');
                        // Still resolve but mark as uncertain
                        resolve({
                            success: false,
                            message: 'Injection completed but success uncertain',
                            processId: processId,
                            dllPath: targetDll,
                            output: stdout.trim(),
                            error: stderr.trim()
                        });
                    }
                });
            });

        } catch (error) {
            console.error('DLL injection error:', error);
            throw error;
        }
    }

    /**
     * Build the injector command based on the platform
     * @param {number} processId - Process ID
     * @param {string} dllPath - DLL path
     * @returns {string} Command to execute
     */
    buildInjectorCommand(processId, dllPath) {
        // Use the PowerShell injector script for actual DLL injection
        const injectorScript = path.join(__dirname, 'injector.ps1');

        if (fs.existsSync(injectorScript)) {
            // Execute PowerShell script with execution policy bypass
            return `powershell -ExecutionPolicy Bypass -File "${injectorScript}" -ProcessId ${processId} -DllPath "${dllPath}"`;
        } else {
            // Fallback to placeholder if script doesn't exist
            console.error('DLL injector script not found. Please ensure injector.ps1 exists.');
            return `powershell -Command "Write-Host 'DLL Injection Failed - Script not found: ${injectorScript}'"`;
        }
    }

    /**
     * Find Fortnite process by name
     * @param {string} processName - Name of the process to find
     * @returns {Promise<number|null>} Process ID or null
     */
    async findProcess(processName = 'FortniteClient-Win64-Shipping.exe') {
        return new Promise((resolve, reject) => {
            // Use tasklist or similar to find the process
            const command = `tasklist /FI "IMAGENAME eq ${processName}" /FO CSV /NH`;

            exec(command, (error, stdout, stderr) => {
                if (error) {
                    reject(new Error(`Failed to find process: ${error.message}`));
                    return;
                }

                const lines = stdout.trim().split('\n');
                if (lines.length > 0 && lines[0].includes(processName)) {
                    // Extract PID from CSV output
                    const parts = lines[0].split(',');
                    if (parts.length >= 2) {
                        const pid = parseInt(parts[1].replace(/"/g, ''));
                        resolve(pid);
                    }
                }

                resolve(null); // Process not found
            });
        });
    }

    /**
     * Wait for a process to start
     * @param {string} processName - Process name to wait for
     * @param {number} timeout - Timeout in milliseconds
     * @returns {Promise<number>} Process ID
     */
    async waitForProcess(processName, timeout = 30000) {
        const startTime = Date.now();

        while (Date.now() - startTime < timeout) {
            const pid = await this.findProcess(processName);
            if (pid) {
                return pid;
            }
            await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
        }

        throw new Error(`Process ${processName} did not start within ${timeout}ms`);
    }
}

module.exports = DLLInjector;

