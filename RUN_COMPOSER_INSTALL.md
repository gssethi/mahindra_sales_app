# Run Composer Install Now

## ✅ Git is Installed!

Since Git is now installed, you can complete the Composer installation.

## Steps:

1. **Open a NEW Command Prompt or PowerShell**
   - Close your current one and open a fresh one
   - This ensures Git is in PATH

2. **Navigate to the api folder:**
   ```powershell
   cd C:\Users\Gurneet\mahindra-tractor-sales\api
   ```

3. **Run Composer Install:**
   ```powershell
   composer install
   ```

4. **Expected Output:**
   ```
   Loading composer repositories with package information
   Updating dependencies
   Lock file operations: 1 install, 0 updates, 0 removals
     - Locking firebase/php-jwt (v6.11.1)
   Writing lock file
   Installing dependencies from lock file
   Package operations: 1 install, 0 updates, 0 removals
     - Installing firebase/php-jwt (v6.11.1): Cloning from git...
   Generating autoload files
   ```

5. **Verify Success:**
   After completion, check:
   ```powershell
   Test-Path vendor\firebase
   ```
   Should return: `True`

---

## If You Still Get Errors:

### "git was not found in your PATH"
- Close and reopen Command Prompt/PowerShell
- Git needs to be in PATH (restart terminal)

### "composer: command not found"
- Composer might not be in PATH
- Try finding Composer:
  ```powershell
  where.exe composer
  ```
- Or reinstall Composer from: https://getcomposer.org/Composer-Setup.exe

---

## After Successful Installation:

Once `composer install` completes successfully, you'll have:
- ✅ `api/vendor/` folder created
- ✅ JWT library installed
- ✅ Ready to start PHP server!

Then you can start the server:
```powershell
cd C:\Users\Gurneet\mahindra-tractor-sales
C:\php\php.exe -S localhost:8000 router.php
```

