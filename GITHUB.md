# Från lokal kod till GitHub

## Första uppladdningen från CachyOS

Hämta Git-paketet flipping-calc-1.2.0.bundle och öppna en terminal i dess mapp. Projektet har en första commit på main. Välj ett nytt mappnamn om flipping-calc redan finns.

```bash
sudo pacman -S --needed git github-cli
git clone -o archive ./flipping-calc-1.2.0.bundle flipping-calc
cd flipping-calc
git remote remove archive
git status
gh auth login --web --git-protocol https
gh auth status
```

Följ inloggningen i webbläsaren. Kontrollera kontonamnet. Dela aldrig koder eller åtkomsttoken i chatten. Följande kommando skapar ett nytt privat repo och laddar upp källkoden. Byt till --public om alla ska kunna läsa den direkt.

```bash
gh repo create flipping-calc --private --source=. --remote=origin --push
gh repo view --web
```

Har du redan ett tomt repo på GitHub? Hoppa över gh repo create och kör i stället följande med ditt eget användarnamn.

```bash
gh auth setup-git
git remote add origin https://github.com/DITT-NAMN/flipping-calc.git
git push -u origin main
```

Har du bara källkoden i ZIP-format? Packa upp och öppna projektmappen. Ersätt kloningen och borttagningen av archive med `git init -b main`, `git add .` och `git commit -m "Flipping Calc 1.2.0"`. Git kan fråga efter namn och e-post. Använd gärna GitHubs privata noreply-adress.

## Kontrollera och släpp en version

Öppna fliken Actions. Kontrollera både Linux- och Windows-jobbet och provkör gärna på riktiga datorer innan du beskriver portarna som stabila. Publicera Arch-paketet som en bilaga under Releases. Kör från projektroten med paketet i samma mapp.

```bash
gh release create v1.2.0 ./flipping-calc-1.2.0-1-any.pkg.tar.zst --draft --title "Flipping Calc 1.2.0" --notes "Paus med Escape samt experimentella portar till Windows och Bazzite."
```

Granska utkastet på GitHub och välj Publish release. GitHub lägger automatiskt till källkoden. Publiceringen följer repots synlighet.

## Nästa ändring

```bash
git status
git add README.md
git diff --cached
git commit -m "Uppdatera installationsguiden"
git push
```

Byt README.md till de filer du faktiskt har ändrat. Lägg aldrig med privata data eller nycklar.

[GitHub CLI för inloggning](https://cli.github.com/manual/gh_auth_login) · [Skapa ett repo](https://cli.github.com/manual/gh_repo_create)
