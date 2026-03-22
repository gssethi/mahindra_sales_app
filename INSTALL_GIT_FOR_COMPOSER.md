# Install Git for Composer (Required)

## Problem
Composer needs either:
- `unzip` command-line tool, OR
- Git (for downloading packages from source)

Your PHP zip extension is loaded, but Composer also needs a system tool to extract packages.

## Solution: Install Git for Windows

1. **Download Git:**
   - I've opened the download page for you
   - Or visit: https://git-scm.com/download/win

2. **Run the Installer:**
   - Use default settings (they're fine)
   - **Important:** Make sure "Add Git to PATH" is checked (it's checked by default)
   - Complete the installation

3. **Restart Command Prompt/PowerShell:**
   - Close your current command prompt
   - Open a new one

4. **Verify Git is installed:**
   ```powershell
   git --version
   ```
   Should show: `git version 2.x.x`

5. **Retry Composer Install:**
   ```powershell
   cd api
   composer install
   cd ..
   ```

---

## Alternative: Manual Package Installation (Not Recommended)

If you don't want to install Git, you can manually download the package, but this is more complicated and not recommended.

---

## Why Git is Needed

Git is a standard development tool that:
- Provides `git` command for downloading source code
- Often includes `unzip` tools
- Is required for many development workflows
- Is safe and commonly used by developers

**Recommendation:** Install Git - it's a small download and will solve your Composer issue.

