<img src="app/ui/flipping-calc.svg" width="72" alt="Miso">

# Flipping Calc

**Du har tio sekunder på dig att mata katten. Lycka till med integralen.**

Flipping Calc är en vetenskaplig kalkylator med svenskt gränssnitt, en egen chiptuneloop och en tjänstekatt som kräver potatis. Räkna med exakta bråk, lös ekvationer och rita grafer medan likhetstecknet flyr och en kommitté granskar din ansökan om division.

| Plattform | Start | Status för 1.2.0 |
|---|---|---|
| CachyOS och Arch Linux | Arch-paket eller `./install.sh` | Paketbygge och automatiska logiktester verifierade |
| Bazzite | `bash install-bazzite.sh` i skrivbordsläge | Experimentell port via Distrobox |
| Windows 10/11 x64 | `start-windows.cmd` | Experimentell port via PySide6 och Qt WebEngine |

## Överlev första minuten

- **F8** eller potatisknappen matar Miso och ger dig tio nya sekunder, även under ett minispel. I Kaoscentralen kan du stänga av matningskravet.
- Vid noll dör Miso. Efter en simulerad krasch stängs programmet kontrollerat. Du har 2,5 sekunder på dig att rädda katten med Escape.
- **Escape** avbryter beräkningen och pausar ljud, animationer och timer. Välj Fortsätt för att återgå till samma svårighetsgrad. Uttrycket finns kvar.
- **♫** styr musik och huvudvolym. Börja lågt. Tre olika sirener turas om vid larm.
- Version 1.2.0 tar bort det störningsfria läget. Äldre inställningar med läge 0 flyttas till Annoying. Historik och prestationer behålls.

## Installation

Packa upp källkoden först. Kör kommandona i projektmappen. Installationen kan kräva internet. Beräkningar, musik, inställningar och historik fungerar lokalt.

### Arch Linux och CachyOS

Stäng ett eventuellt gammalt fönster. Om du har hämtat det färdiga osignerade paketet, kör i samma mapp som paketet.

```bash
sudo pacman -U ./flipping-calc-1.2.0-1-any.pkg.tar.zst
flipping-calc
```

Bygg själv med `makepkg -si` från projektroten som vanlig användare med base-devel installerat. Ett tredje alternativ är användarinstallation med `./install.sh --deps` följt av `./install.sh`. Starta då med `~/.local/bin/flipping-calc`. Välj ett installationssätt för att undvika dubbla menygenvägar.

### Bazzite

Öppna en terminal i skrivbordsläge. Lägg projektmappen under din hemkatalog. Du behöver Distrobox och Podman.

```bash
bash install-bazzite.sh
```

Skriptet skapar eller återanvänder Arch-behållaren flipping-calc-arch, uppdaterar dess paket, bygger med makepkg och exporterar programmet till skrivbordsmenyn. Läs igenom pakethanterarens frågor. Distrobox delar hemkatalog med värden. Du kan också starta direkt med `distrobox enter flipping-calc-arch -- flipping-calc`. Uppdatera genom att köra skriptet igen med ny källkod.

### Windows

1. Installera [Python 3.12 för Windows x64](https://www.python.org/downloads/windows/) med Python Launcher. Kontrollera med `py -3.12 --version`.
2. Packa upp hela ZIP-filen i en skrivbar mapp.
3. Dubbelklicka på **start-windows.cmd**. Första starten skapar en lokal .venv och hämtar NumPy och PySide6. Använd samma fil vid följande starter.

Inställningar sparas i `%LOCALAPPDATA%\FlippingCalc\state.json`. För att testa Windows-fönstret, kör `.venv\Scripts\python.exe -I app\windows.py --smoke` i cmd från projektroten. Avinstallera genom att ta bort projektmappen. Inställningsfilen ligger separat.

## Första uträkningen

Skriv `1+1` och tryck Enter eller klicka på likhetstecknet. Klicka på lägesnamnet högst upp för att ändra svårighet. Klicka på **ƒx** eller **Matris** för att ladda ett redigerbart exempel. **Graf** använder uttrycket i fältet, eller sinus om fältet är tomt. Tid och vinkelläge visas under respektive historikpost. Klicka på en post för att hämta tillbaka uttrycket och dess vinkelläge.

Använd decimalpunkt och skriv alltid multiplikation explicit med * eller ×. Komma skiljer argument. **RAD** och **DEG** gäller både trigonometriska och inversa trigonometriska funktioner. En ensam likhet i uttrycket betyder ekvation. Använd Enter för att beräkna.

| Uttryck | Betydelse |
|---|---|
| `-2^2 + 3! + 1/2` | Potenser före unärt minus. Exakt svar 5/2 |
| `2.5e-3 * 1000` | Vetenskaplig notation |
| `sin(pi/2)`, `acos(0)`, `atan(1)` | Använd RAD för radianer |
| `ln(e)`, `log(100)`, `log(81,3)` | Naturlig logaritm, bas 10 och valfri positiv reell bas skild från 1 |
| `sqrt(-4)`, `(2+3*i)^2`, `abs(3+4*i)` | Komplexa tal |
| `root(-27,3)`, `exp(2)`, `phi^2` | Udda reell rot, exponentialfunktion och gyllene snittet |
| `diff(x^3,2)` | Numerisk derivata vid x = 2 |
| `integral(sin(x),0,pi)` | Numerisk bestämd integral i RAD |
| `x^2-5*x+6=0`, `solve(x^3-1)` | Polynom i x upp till grad 8, även komplexa rötter |
| `plot(x^2-3)` | 801 provpunkter mellan −10 och 10, justerbar y-skala |
| `det([[1,2],[3,4]])` | Determinant |
| `inv([[1,2],[3,4]])` | Invers |
| `transpose([[1,2]])` | Transponat |
| `[[1,2],[3,4]]*[[5],[6]]` | Matrisprodukt. Även summa, differens och skalärmultiplikation |

### Precision och gränser

Heltal, decimaler och bråk hanteras med exakt rationell aritmetik där det går. **≈** markerar flyttalsberäkningar. Värden med π, e, φ, komplexa tal, numerisk analys och allmänna polynomrötter kan innehålla avrundningsfel. Rationella svar visas som bråk. Potenser med bråkexponent följer den komplexa huvudgrenen. Använd root för reella udda rötter.

Använd släta funktioner för derivator och kontinuerliga funktioner på slutna, ändliga intervall för integraler. Derivatan uppskattas med finita differenser och integralen med adaptiv Simpsonkvadratur. Singulariteter, extrema skalor, mycket snabb oscillation och nästan sammanfallande rötter kan ge osäkra värden. Grafen är en sampling och kan missa detaljer. Här finns ingen allmän symbolisk algebra eller garanti om korrekt avrundning i alla numeriska problem.

Gränserna omfattar 512 tecken, 180 syntaxnoder, matriser upp till 10 × 10, fakultet upp till 1000 och separata storleksgränser för potenser och resultat. Python läser syntaxträdet och tolkar bara godkända noder och funktionsnamn. Ingen användartext körs som Python eller JavaScript. Varje uträkning körs i en egen process med sex sekunders tidsgräns. Linux har dessutom 768 MiB adressrymd och fyra sekunders mjuk CPU-gräns. Ett avbrutet jobb får inte skriva över nästa svar.

## Så motarbetar du kalkylatorn

| Läge | Vad som händer |
|---|---|
| Mild | Sporadiska invändningar |
| Annoying | Standardläget med regelbundna störningar |
| Unbearable | Flera visuella fel kan pågå samtidigt |
| Psychological Warfare | De flesta handlingar utlöser kaos |
| Final Boss | Obligatorisk CAPTCHA, omröstning och direktörsstrid före resultatet |
| Anpassat | 28 separata reglage, slumpfrö och händelseintervall |

I Anpassat är ett procenttal sannolikheten när händelsen är aktuell. Ett värde på 100 för fisket innebär att det alltid startar när det lottas fram som hinder. Noll stänger av händelsen. Tidsstyrda händelser varierar kring intervallet. Samma startfrö, läge, inmatningar och händelseordning ger samma slumptal. Annan timing, musrörelser och bakgrundshändelser kan ändra förloppet. Använd **Använd och starta om kaoset** för att nollställa generatorn.

- Vid gravitationsfel klickar du på tangenterna i högarna längst ned. De återvänder till sina platser en efter en.
- Vid knappfiske väntar du tills fisken är i det gröna fältet. En sovande tangent behöver tre tryck.
- Vid division räcker ett påhittat skäl. Formulärtexten sparas aldrig. Sjuan Plus kostar ingenting och använder inga konton.
- Under **Mer** finns MisoOS, rekursiva räknare, meningslösa inställningar, räknaren för räknarknappen och manuell provkörning av störningar i kaoslägena.
- Tonerna syntetiseras lokalt med begränsad förstärkning. Börja gärna med volymen på noll. Den faktiska ljudnivån beror också på datorn och hörlurarna. Notknappen styr ljudet.

### Statistik och lokal lagring

På Linux sparas inställningar, de senaste 120 resultaten, tider och räknare i `${XDG_DATA_HOME:-~/.local/share}/flipping-calc/state.json`. Med standardinställning är det ~/.local/share/flipping-calc/state.json. Inga data skickas vidare. Rensa historiken i appen eller flytta undan filen när appen är stängd för att återställa allt.

Tid per beräkning mäts från första ändringen tills svaret kommer. Tid i avbrott är ett sekundvis uppskattat mått på väntetid i kaosläge. Missar omfattar undanmanövrer, knappmellanrum, felklick under blockering och missade fiskar. Statistikfliken visar även upplåsta prestationer.

| Prestation | Villkor |
|---|---|
| Mathematical Survivor | 10 beräkningar |
| Employee of the Month | 20 blanketter |
| Touch Grass | 30 minuter i appen |
| Against All Odds | 1 + 1 i Final Boss |
| Stockholm Syndrome | 100 starter |
| Skill Issue | 15 missar på samma knapp |

## Utveckling och test på Linux

- app/main.py hanterar GTK-fönstret, Escape, lokal lagring och arbetsprocessen.
- app/engine.py tolkar uttryck och beräknar resultat oberoende av gränssnittet.
- app/ui/chaos.js hanterar slumptal, händelser, ljud och minispel.
- app/ui/app.js hanterar inmatning, graf, historik, MisoOS och inställningar.
- app/ui/scene.js ritar pixelmiljön och Miso. HTML, CSS och SVG finns i samma katalog.

Kör från projektroten.

```bash
python -B -m unittest discover -s tests -v
desktop-file-validate flipping-calc.desktop
python app/main.py --smoke
```

De två första kommandona kräver ingen bildskärm. Gränssnittstestet använder JavaScriptCore med förenklade DOM-objekt. Det sista kommandot öppnar ett riktigt GTK-fönster och kontrollerar beräkning, graf och avbrott utan att skriva användardata. Kör det i en grafisk session. Vid behov kan du välja `GDK_BACKEND=wayland` eller `GDK_BACKEND=x11` före kommandot om motsvarande bildskärmsserver finns.

Avinstallera pacman-paketet med `sudo pacman -R flipping-calc`. För en lokal användarinstallation tar du bort ~/.local/bin/flipping-calc, ~/.local/lib/flipping-calc och enbart de programspecifika filerna under ~/.local/share/{applications,doc,licenses,icons/hicolor/scalable/apps}. Statistikfilen ligger separat. MIT-licens, se LICENSE.

## Bidra

Se [GitHub-guiden](GITHUB.md) för första publicering och framtida ändringar. GitHub Actions testar räknemotorn och fönsterstart på Linux och Windows. Bazzite behöver även testas i en riktig Distrobox. Projektet distribueras under [MIT-licensen](LICENSE).
