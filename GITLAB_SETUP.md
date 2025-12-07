# GitLab Setup Instructions

## Prerequisites
- Git installed on your system
- GitLab account and repository created

## Steps to Push to GitLab

### 1. Create a GitLab Repository

1. Go to your GitLab instance (e.g., `https://gitlab.com` or your organization's GitLab)
2. Click "New Project" or "Create Repository"
3. Choose "Create blank project"
4. Name it (e.g., `vocab-builder`)
5. Set visibility (Private/Internal/Public)
6. **DO NOT** initialize with a README (we already have one)
7. Click "Create project"

### 2. Add GitLab Remote

Copy your GitLab repository URL (HTTPS or SSH) and run:

```bash
cd /Users/samuelabreha/Downloads/projswe

# For HTTPS (recommended for first time)
git remote add origin https://gitlab.com/your-username/vocab-builder.git

# OR for SSH (if you have SSH keys set up)
# git remote add origin git@gitlab.com:your-username/vocab-builder.git
```

**Replace `your-username/vocab-builder` with your actual GitLab username and repository name.**

### 3. Verify Remote

```bash
git remote -v
```

You should see:
```
origin  https://gitlab.com/your-username/vocab-builder.git (fetch)
origin  https://gitlab.com/your-username/vocab-builder.git (push)
```

### 4. Push to GitLab

```bash
# Push main branch (or master if that's your default)
git branch -M main
git push -u origin main
```

If your default branch is `master`:
```bash
git push -u origin master
```

### 5. Authentication

If prompted for credentials:
- **HTTPS**: Use your GitLab username and a Personal Access Token (not your password)
  - Create token: GitLab → Settings → Access Tokens → Create with `write_repository` scope
- **SSH**: Ensure your SSH key is added to GitLab

## Troubleshooting

### If you get "remote origin already exists":
```bash
git remote remove origin
git remote add origin <your-gitlab-url>
```

### If you need to force push (use with caution):
```bash
git push -u origin main --force
```

### If authentication fails:
1. Generate a Personal Access Token in GitLab
2. Use the token as your password when pushing via HTTPS

## Quick Reference

```bash
# Check status
git status

# Add changes
git add .

# Commit changes
git commit -m "Your commit message"

# Push to GitLab
git push origin main

# Pull latest changes
git pull origin main
```

## Repository Structure

After pushing, your GitLab repository will contain:
- `README.md` - Main documentation
- `frontend/` - React TypeScript frontend
- `src/` - Spring Boot backend (Java)
- `.gitignore` - Git ignore rules
- `pom.xml` - Maven configuration (if backend exists)

---

**Note**: The `node_modules` folder is excluded via `.gitignore` and won't be pushed. Users will need to run `npm install` after cloning.

