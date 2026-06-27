const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const SANDBOX_DIR = path.join(__dirname, '..', 'git-practice-sandbox');
const FILE_PATH = path.join(SANDBOX_DIR, 'conflict-file.md');

console.log('🤖 Git Conflict Simulator Setup Started...');

// Helper to run shell commands in sandbox directory
function runCmd(cmd) {
  try {
    return execSync(cmd, { cwd: SANDBOX_DIR, stdio: 'pipe' }).toString().trim();
  } catch (err) {
    // If it's a merge conflict, it will throw an error, which is expected
    if (cmd.includes('merge')) {
      return 'MERGE_CONFLICT_TRIGGERED';
    }
    throw err;
  }
}

// 1. Clean and recreate the directory
if (fs.existsSync(SANDBOX_DIR)) {
  console.log('🧹 Cleaning old git-practice-sandbox directory...');
  // Recursive delete in Node.js
  fs.rmSync(SANDBOX_DIR, { recursive: true, force: true });
}
fs.mkdirSync(SANDBOX_DIR);

try {
  // 2. Initialize Git repo
  console.log('📦 Initializing git repository...');
  runCmd('git init');
  
  // Try to set branch to 'main'
  try {
    runCmd('git checkout -b main');
  } catch (e) {
    // Older git versions might not support checkout -b on empty repo, will do after commit
  }

  // 3. Configure local credentials (sandbox only, does not affect global config)
  console.log('👤 Configuring local git credentials...');
  runCmd('git config user.name "Developer Trainee"');
  runCmd('git config user.email "trainee@example.com"');

  // 4. Create base file
  console.log('📝 Creating initial file: conflict-file.md...');
  const initialContent = `# Git Practice: Merging Conflicts

This is a practice file to demonstrate how git branches merge.
Developers work on separate branches to keep code isolated.

[ORIGINAL CONTENT] - This line will be edited differently on two separate branches.

Below is a stable footer section.
`;
  fs.writeFileSync(FILE_PATH, initialContent, 'utf8');

  // 5. Add and commit initial file
  console.log('💾 Committing initial file on branch: main...');
  runCmd('git add conflict-file.md');
  runCmd('git commit -m "feat: add initial practice file"');

  // Ensure branch is named 'main'
  try {
    runCmd('git branch -M main');
  } catch (e) {}

  // 6. Create feature-a branch
  console.log('🌿 Creating and switching to branch: feature-a...');
  runCmd('git checkout -b feature-a');

  // 7. Edit file on feature-a
  const featureAContent = `# Git Practice: Merging Conflicts

This is a practice file to demonstrate how git branches merge.
Developers work on separate branches to keep code isolated.

[FEATURE-A CONTENT] - Feature A is adding its custom modifications here!

Below is a stable footer section.
`;
  fs.writeFileSync(FILE_PATH, featureAContent, 'utf8');
  console.log('💾 Committing changes on branch: feature-a...');
  runCmd('git add conflict-file.md');
  runCmd('git commit -m "feat: update line with feature-a changes"');

  // 8. Switch back to main
  console.log('🔄 Switching back to branch: main...');
  runCmd('git checkout main');

  // 9. Edit file on main differently
  const mainContent = `# Git Practice: Merging Conflicts

This is a practice file to demonstrate how git branches merge.
Developers work on separate branches to keep code isolated.

[MAIN CONTENT] - Main branch is updating this line with its own changes!

Below is a stable footer section.
`;
  fs.writeFileSync(FILE_PATH, mainContent, 'utf8');
  console.log('💾 Committing changes on branch: main...');
  runCmd('git add conflict-file.md');
  runCmd('git commit -m "feat: update line with main changes"');

  // 10. Attempt to merge feature-a into main (this triggers conflict)
  console.log('💥 Merging feature-a into main (expecting conflict)...');
  const mergeResult = runCmd('git merge feature-a');

  if (mergeResult === 'MERGE_CONFLICT_TRIGGERED') {
    console.log('\n🔥 SUCCESS: Git Merge Conflict Triggered Perfectly!');
    console.log('--------------------------------------------------');
    console.log('📂 Open the file in your editor:');
    console.log(`   git-practice-sandbox/conflict-file.md`);
    console.log('--------------------------------------------------');
    console.log('🔧 STEPS TO RESOLVE THE CONFLICT:');
    console.log('1. Open conflict-file.md. You will see conflict markers:');
    console.log('   <<<<<<< HEAD');
    console.log('   [MAIN CONTENT] ...');
    console.log('   =======');
    console.log('   [FEATURE-A CONTENT] ...');
    console.log('   >>>>>>> feature-a');
    console.log('2. Edit the file to keep the version you want, or combine both.');
    console.log('3. Delete the conflict marker lines (<<<<<<<, =======, >>>>>>>).');
    console.log('4. Save the file.');
    console.log('5. In your terminal, run:');
    console.log('   cd git-practice-sandbox');
    console.log('   git add conflict-file.md');
    console.log('   git commit -m "merge: resolve conflict between main and feature-a"');
    console.log('--------------------------------------------------');
  } else {
    console.log('⚠️ Merge completed without conflict? That is unexpected.');
  }

} catch (err) {
  console.error('❌ Error setting up Git conflict:', err.message);
  if (err.stderr) {
    console.error('Command Output:', err.stderr.toString());
  }
}
