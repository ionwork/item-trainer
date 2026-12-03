# Recherche Phase 0: Item-Lerntrainer (Annie Mid, Amumu Jungle)

Stand: 2026-12-04. Live-Patch: **26.23** (Data Dragon `16.23.1`, lolalytics nennt ihn „Patch 16.23"). Patch 26.24 kommt am 9.12.2026 (letzter der Season) [S7].

## Quellen

| Kürzel | Quelle |
|---|---|
| DD | Riot Data Dragon `16.23.1`: `https://ddragon.leagueoflegends.com/cdn/16.23.1/data/{en_US,de_DE}/item.json` und `champion.json`. Alle Item-Werte und Item-Texte unten stammen von hier. |
| PN26.1 | https://www.leagueoflegends.com/en-us/news/game-updates/patch-26-1-notes/ |
| PN26.16 | https://www.leagueoflegends.com/en-us/news/game-updates/league-of-legends-patch-26-16-notes/ |
| GF | https://guides-factory.com/guides/lol-role-quests-guide (Drittanbieter) |
| W-Armor | https://wiki.leagueoflegends.com/en-us/Armor |
| W-MR | https://wiki.leagueoflegends.com/en-us/Magic_resistance |
| W-APen | https://wiki.leagueoflegends.com/en-us/Armor_penetration |
| W-MPen | https://wiki.leagueoflegends.com/en-us/Magic_penetration |
| W-GW | https://wiki.leagueoflegends.com/en-us/Grievous_Wounds |
| W-Crit | https://wiki.leagueoflegends.com/en-us/Critical_strike |
| W-True | https://wiki.leagueoflegends.com/en-us/True_damage |
| W-Item | https://wiki.leagueoflegends.com/en-us/Item |
| W-Annie | https://wiki.leagueoflegends.com/en-us/Annie |
| W-Amumu | https://wiki.leagueoflegends.com/en-us/Amumu |
| LA-Annie | https://lolalytics.com/lol/annie/counters/ (Patch 16.23, Emerald+) |
| LA-Amumu | https://lolalytics.com/lol/amumu/counters/ (Patch 16.23, Emerald+) |
| LA-Tier | https://lolalytics.com/lol/tierlist/?lane={top,jungle,middle,bottom,support} (Patch 16.23, Emerald+) |
| LA-Build | https://lolalytics.com/lol/{champion}/build/?lane={lane} (Patch 16.23, Emerald+) |
| MOB | https://mobalytics.gg/lol/champions/annie/build/mid, https://mobalytics.gg/lol/champions/amumu/build/jungle (über Websuche gelesen, Seite selbst blockt Fetcher mit 403) |
| S7 | https://www.hotspawn.com/league-of-legends/news/league-of-legends-patch-26-24 |

Konfidenz:
- **verified**: Fakt steht wörtlich in der Quelle.
- **derived**: Schluss aus verified-Fakten (z. B. „Item X hat 40 % Wounds → X ist Antiheal"). Kein Coach und keine Build-Seite hat genau diesen Satz gesagt.
- **unverified**: eigenes Kit-/Coaching-Wissen oder widersprüchliche Quellen. Wird in der UI markiert.

Winrates aus Screenshots und lolalytics stehen hier nur als Kontext. Sie begründen keine Regel.

---

## a) Grundlagen

### Schaden und Resistenzen
- **AD/AP**: Items geben Attack Damage (physisch) oder Ability Power (magisch). Data Dragon führt sie als Tags `Damage` und `SpellDamage` [DD] (verified).
- **Armor/MR**: Schaden nach Resistenz = Schaden × 100 / (100 + R) für R ≥ 0. Jeder Punkt gibt 1 % effektive HP gegen diesen Schadenstyp [W-Armor, W-MR] (verified).
- **True Damage** ignoriert Armor und MR. Schilde blocken ihn trotzdem [W-True] (verified).

### Penetration (Reihenfolge) [W-APen, W-MPen] (verified)
1. Flat-Reduktion (kann unter 0 gehen)
2. %-Reduktion
3. %-Penetration
4. Flat-Penetration (bei AD: Lethality)

Penetration senkt die Resistenz nicht unter 0. Flat-Pen lohnt sich gegen Squishies mit wenig MR. %-Pen lohnt sich gegen Gegner, die MR stapeln (derived).

Magic-Pen-Items [DD] (verified):

| Item | ID | Pen | Gold |
|---|---|---|---|
| Sorcerer's Shoes (Zaubererschuhe) | 3020 | 12 flat | 1100 |
| Spellslinger's Shoes (Schuhe des Zauberkünstlers), nur Mid-Quest | 3175 | 20 flat + 8 % | (Quest) |
| Shadowflame (Schattenflamme) | 4645 | 15 flat | 3200 |
| Stormsurge (Sturmblitz) | 4646 | 15 flat | 2800 |
| Blighting Jewel (Pestjuwel), Komponente | 4630 | % (Komponente) | 1100 |
| Void Staff (Leerenstab) | 3135 | 40 % | 3000 |
| Cryptbloom (Kryptablume) | 3137 | 30 % | 3000 |
| Bloodletter's Curse (Fluch des Aderlassers) | 8010 | MR-Reduktion 7,5 % × 4 Stacks | 2900 |
| Malignance (Bösartigkeit) | 3118 | R-Treffer erzeugt Hatefog mit MR-Reduktion | 2700 |
| Abyssal Mask (Höllenmaske), Tank-Item | 8020 | Gegner in der Nähe nehmen 12 % mehr Magieschaden | 2650 |

### Grievous Wounds / Antiheal [W-GW, DD]
- Stärke: **40 %** auf Heilung und HP-Regeneration. Kein Stacking. Schilde werden nicht reduziert [W-GW] (verified).
- Kaufbare Quellen in 16.23.1 [DD] (verified):
  - Magisch: Oblivion Orb (Kugel des Untergangs, 3916, 800 g) → Morellonomicon (3165, 2850 g)
  - Physisch: Executioner's Calling (3123, 800 g) → Chempunk Chainsword (6609) oder Mortal Reminder (3033)
  - Tank: Bramble Vest (Dornenweste, 3076, 800 g) → Thornmail (Dornenpanzer, 3075, 2450 g). **Nur wenn der Gegner dich mit einem Angriff trifft** („When struck by an Attack").
- Chemtech Putrifier (3011) hat Wounds, ist aber `purchasable: false` [DD]. Nicht im Shop.

### Kritische Treffer [W-Crit, DD]
- Crit macht standardmäßig 200 % Schaden [W-Crit] (verified). Ob 26.1 den Wert von 175 % auf 200 % zurückgesetzt hat, konnte ich nicht wörtlich bestätigen (**unverified**).
- Anti-Crit: Randuin's Omen (3143) nimmt **30 % weniger Schaden durch Crits** [DD] (verified).
- Gegen Auto-Attacks allgemein: Plated Steelcaps / Armored Advance −10 % Angriffsschaden, Frozen Heart −20 % Angriffstempo bei Gegnern in der Nähe [DD] (verified).

### Item-Klassen [W-Item] (verified)
Starter, Basic, Epic, Legendary, dazu Boots (eigenes System) und Consumables. Boots haben 3 Tiers: T1 Boots (25 MS), T2 (45 MS, z. B. Sorcerer's Shoes), T3 = exklusive Upgrades, die nur über die **Mid-Quest** kommen.

T3-Boots [DD] (verified):

| T3 | aus T2 | Werte 16.23.1 |
|---|---|---|
| Spellslinger's Shoes (3175) | Sorcerer's Shoes | 20 Magic Pen, 8 % Magic Pen, 45 MS |
| Armored Advance (3174) | Plated Steelcaps | 35 Armor, 45 MS, −10 % Angriffsschaden, Schild nach physischem Schaden |
| Chainlaced Crushers (3173) | Mercury's Treads | 25 MR, 45 MS, 30 % Tenacity, Schild nach Magieschaden |
| Crimson Lucidity (3171) | Ionian Boots | AH, 45 MS |
| Gunmetal Greaves (3172) | Berserker's Greaves | AS, LS, 45 MS |
| Swiftmarch (3170) | Boots of Swiftness | MS |
| Immortal Path (3168) | Gluttonous Greaves | LS/Vamp |

### Role Quests
Ablauf [PN26.1] (verified): Jeder Spieler bekommt automatisch die Quest seiner Position. Punkte kommen ab 1:05 passiv (mehr in der eigenen Lane), durch Minions, Türme, Plates, Takedowns und Schaden. Bei voller Punktzahl gibt es die Belohnung. Spielen außerhalb der Lane wird bestraft.

| Rolle | Belohnung | Quelle | Konfidenz |
|---|---|---|---|
| **Mid** | T2-Boots werden zu T3-Boots (z. B. Sorcerer's → Spellslinger's). 1350 Punkte. Dazu laut 26.1 ein verstärkter Recall alle 5 min | PN26.1 | verified |
| Mid (später) | 26.9: verstärkter Recall entfernt, dafür +6 % Bonus-AD/AP, 26.11: +8 % | GF | **unverified** |
| Mid-Boots | Spellslinger's Shoes 18 → 20 flat Magic Pen (8 % bleibt) | PN26.16, DD | verified |
| **Jungle** | Quest über Pet-Stacks (35). Danach +4 % MS im Jungle/River, +8 % außerhalb des Kampfes, +10 Gold und +10 XP pro großem Monster. Smite 600/1000/1400 | PN26.1 | verified |
| Jungle-Pet | Mosstomper Seedling: Pet wächst durch Monster. Voll ausgewachsen schließt es die Quest ab und gibt einen Schild außerhalb des Kampfes und nach großen Monstern | DD (1103) | verified |
| Top | Level-Cap 20, +600 XP, +12,5 % XP. Teleport-Upgrade | PN26.1 | verified (spätere Änderungen laut GF unverified) |
| Bot | +300 Gold, +2 Gold pro Minion, +50 Gold pro Takedown, Boots wandern in den Quest-Slot | PN26.1 | verified |
| Support | Control Ward 40 g, 2 Wards im Quest-Slot. 26.16 ändert die Penalty auf −33 % bis Level 5 | PN26.1, PN26.16 | verified |

Item-Änderungen 26.1: Laut Zusammenfassung des nicht wörtlich gelesenen Patchnotes-Teils sind Dusk and Dawn, Fiendhunter Bolts, Endless Hunger, Bastionbreaker, Actualizer, Hexoptics C44, Bandlepipes, Protoplasm Harness und Whispering Circlet neu. Hextech Gunblade und Stormrazor sind zurück. Luden's Companion heißt wieder Luden's Echo (**unverified**). Alle genannten Items stehen in DD 16.23.1, sind also aktuell kaufbar (verified).

### Data-Dragon-Fallen (für die Datenschicht, verified per DD)
- 6-stellige IDs (`32xxxx`, `66xxxx`) haben `maps.11 = true`, sind aber Modus-Varianten (z. B. `323070` Tear-Duplikat, `663064` Veigar's Talisman). **Filter: nur IDs ≤ 4 Stellen.**
- Namen mit „Placeholder" (z. B. `7050 Gangplank Placeholder`) raus.
- `hideFromAll: true` (z. B. `2421 Shattered Armguard`) raus.
- `purchasable: false` (z. B. `3011 Chemtech Putrifier`) raus.
- Jungle-Pets haben je zwei IDs (Mosstomper `1103` und `1105`).
- T3-Boots stehen als kaufbar mit `from: [T2]` drin. Im Shop nur nach der Mid-Quest anbieten (eigener Tag `quest_only`).
- de_DE-Namen weichen stark ab (z. B. Void Staff = „Leerenstab", Thornmail = „Dornenpanzer"). Shop-Suche muss de und en durchsuchen.

---

## b) Annie Mid

### Kit-Fakten [W-Annie] (verified, „Last changed V26.23")
- Klasse Burst, Ranged, Mana. Ganzer Schaden magisch.
- Passiv Pyromania: Nach 4 Stacks betäubt die nächste Q, W oder R für 1,25/1,5/1,75 s. **Stacks zählen auch, wenn ein Spell Shield die Fähigkeit blockt.**
- E Molten Shield: Schild für sich, einen Verbündeten und Tibbers. Angreifer, die den Schild schlagen, nehmen Magieschaden.
- R Tibbers: 150/275/400 (+75 % AP) Flächenschaden, dann ein Pet für 45 s. Tibbers hat passiv 10/15/20 % Magic Pen.

### Standard-Build aus Screenshot 3 (Icon-Match gegen DD-Icons, Score ≥ 0,93, verified)

| Phase | Items (ID) |
|---|---|
| Start | Doran's Ring (1056) + 2× Health Potion (2003) |
| Core | Malignance (3118) → Sorcerer's Shoes (3020) → Hextech Rocketbelt (3152) |
| Quest-Belohnung | Spellslinger's Shoes (3175) |
| Item 4 | Shadowflame (4645) / Mejai's Soulstealer (3041) |
| Item 5 | Rabadon's Deathcap (3089) / Mejai's (3041) / Zhonya's Hourglass (3157) |
| Item 6 | Rabadon's (3089) / Zhonya's (3157) / Mejai's (3041) |

Mobalytics bestätigt den Core Malignance → Sorcerer's → Rocketbelt und listet danach Shadowflame, Zhonya's, Rabadon's. Situativ nennt es Void Staff, Banshee's Veil, Rylai's und Cryptbloom [MOB] (verified).

### Situative Items mit Trigger

| Item | Trigger | Warum (Item-Text DD) | Konfidenz |
|---|---|---|---|
| Oblivion Orb (3916) → Morellonomicon (3165) | Gegner mit starker Heilung: Soraka, Yuumi, Nami, Vladimir, Sylas, Aatrox, Dr. Mundo; oder Lifesteal/Omnivamp-Items (Bloodthirster, Riftmaker, Endless Hunger, Gunblade, Spirit Visage) | 40 % Wounds bei Magieschaden. Orb ist früh billig (800 g) | Item derived, Heiler-Liste **unverified** |
| Void Staff (3135) | ≥ 2 Gegner mit MR-Items (Mercury's, Kaenic Rookern, Force of Nature, Jak'Sho, Wit's End, Maw, Banshee's, Abyssal Mask) oder Tanks mit MR | 40 % Magic Pen. Wirkt erst gegen hohe MR stark | derived |
| Shadowflame (4645) | Squishy-Gegner (wenig MR) | 15 flat Pen + Magie-„Crit" unter 40 % HP | derived |
| Cryptbloom (3137) | Wie Void Staff, wenn das Team Heilung im Kampf braucht | 30 % Pen + Heil-Nova | derived |
| Zhonya's Hourglass (3157), früh Seeker's Armguard (2420) | AD-Assassinen oder Dive: Zed, Talon, Kha'Zix, Qiyana, Naafiri, Rengar; dazu Akali/Fizz/Diana (AP, Stasis wirkt trotzdem) | 50 Armor + 2,5 s Stasis | derived |
| Banshee's Veil (3102) | Pick-Comps oder AP-Burst mit Skillshot-Engage: Blitzcrank, Thresh, Nautilus, Morgana, Lux, Syndra, Ahri, LeBlanc | Spell Shield blockt die nächste gegnerische Fähigkeit, + 40 MR | derived |
| Mercury's Treads (3111) statt Sorcerer's | Viel CC + viel Magieschaden beim Gegner | 20 MR + 30 % Tenacity. Wird mit Quest zu Chainlaced Crushers | derived. Ob Annie Mid Mercury's statt Sorcerer's kauft: **unverified** |
| Sorcerer's → Spellslinger's | Standard (Quest-Belohnung) | 12 → 20 flat + 8 % Pen | verified |
| Rabadon's Deathcap (3089) | Ab Item 4/5, wenn du nicht unter Druck stehst | +30 % AP | derived |
| Mejai's Soulstealer (3041) | Wenn du vorne liegst (Stacks) | Glory-Stacks, verliert 10 bei Tod | derived |
| Rylai's (3116), Stormsurge (4646) | Rylai gegen Kiter/Mobile, Stormsurge als Burst-Option | DD-Texte | **unverified** als Annie-Option |

### Matchups (Klassifizierung nach LA-Annie, Patch 16.23; Begründung = Mechanik)
LA-Annie: Annie ist „countered most by Neeko, Gragas & Heimerdinger" und „strongest counter to Kai'Sa, Tristana & Ezreal" (verified).

| Matchup | Gegner (LA-Annie) | Mechanische Begründung | Konfidenz |
|---|---|---|---|
| schwer | Neeko, Gragas, Heimerdinger, Gwen, Sion, Gangplank, Diana, Twitch | Gragas/Gwen/Sion haben Tank- oder Burst-Werkzeuge gegen Annies kurze Range. Heimerdinger zonet mit Türmen. Gwen wird in ihrem W-Nebel unangreifbar. | Liste verified, Begründung **unverified** |
| leicht | Kai'Sa, Tristana, Ezreal, Smolder, Lucian, Brand, Jayce, Taliyah, Yasuo, Kennen, Irelia | Viele davon sind Marksmen oder Skillshot-Mages mit wenig Sustain. Gegen Stun + Burst haben sie wenig Antworten. | Liste verified, Begründung **unverified** |

---

## c) Amumu Jungle

### Kit-Fakten [W-Amumu] (verified, Wiki „Last changed V25.18". Kann hinter dem Live-Patch zurückliegen)
- Vanguard, Melee, Mana. Schaden ist magisch.
- Passiv Cursed Touch: Verfluchte Ziele nehmen **10 % des Magieschadens zusätzlich als True Damage**.
- W Despair: Toggle, Magieschaden mit **% maximale HP** des Ziels.
- E Tantrum passiv: Senkt **jede physische Schadensinstanz um 5–13 (+3 % Bonus-Armor) (+3 % Bonus-MR)**, maximal 50 %. Das ist stark gegen viele kleine Treffer (Auto-Attacks) und schwach gegen wenige große Treffer, Magieschaden und True Damage (derived).
- R: 1,5 s Stun in 550 Radius.

### Standard-Build aus Screenshot 4 (Icon-Match, Score ≥ 0,92, verified)

| Phase | Items (ID) |
|---|---|
| Start | Mosstomper Seedling (1103) + Health Potion (2003) |
| Core | Liandry's Torment (6653) → Plated Steelcaps (3047) → Sunfire Aegis (3068) |
| Item 4 | Abyssal Mask (8020) / Thornmail (3075) |
| Item 5 | Jak'Sho, The Protean (6665) / Thornmail (3075) / Abyssal Mask (8020) |
| Item 6 | Jak'Sho (6665) / Randuin's Omen (3143) / Thornmail (3075) |

Mobalytics bestätigt Liandry's → Plated Steelcaps → Sunfire Aegis, danach Abyssal Mask, Jak'Sho, Thornmail oder Randuin's [MOB] (verified).

### Situative Items mit Trigger

| Item | Trigger | Warum (DD) | Konfidenz |
|---|---|---|---|
| Plated Steelcaps (3047) → Armored Advance | ≥ 3 AD-Gegner, besonders Auto-Attacker | 25 Armor, −10 % Angriffsschaden | derived |
| Mercury's Treads (3111) | ≥ 3 AP-Gegner oder viel CC | 20 MR + 30 % Tenacity | derived |
| Randuin's Omen (3143) | Crit-ADC + weitere Crit-Träger (IE, Navori, Collector, Yun Tal) | 75 Armor, −30 % Crit-Schaden | derived |
| Frozen Heart (3110) | Angriffstempo-Carries (Vayne, Jinx, Yi, Kog'Maw) | 75 Armor, −20 % AS bei Gegnern in der Nähe | derived |
| Thornmail (3075), früh Bramble Vest (3076) | Gegner, die **dich mit Auto-Attacks** treffen und heilen: Lifesteal-Bruiser, Yi, Vayne mit BotRK, Darius | Wounds nur bei Angriffen auf dich | derived. Darius-Heilung = Kit-Wissen, **unverified** |
| Oblivion Orb → Morellonomicon (AP-Hybrid) | Heiler, die dich nicht anschlagen (Soraka, Yuumi, Vladimir) | Wounds bei Magieschaden | derived. Ob Amumu das kauft: **unverified** |
| Force of Nature (4401) | Dauerhafter Magieschaden, viele Treffer (Brand, Cassiopeia, Liandry's-Träger) | 55 MR, +70 MR nach 8 Magie-Treffern | derived |
| Kaenic Rookern (2504) | AP-Burst (Syndra, LeBlanc, Annie, Veigar) | 80 MR + Magieschild nach 15 s ohne Magieschaden | derived |
| Abyssal Mask (8020) | Standard, wenn das eigene Team AP hat | 45 MR, +12 % Magieschaden auf Gegner in der Nähe | derived |
| Jak'Sho (6665) | Gemischter Schaden, lange Teamfights | 45/45, +30 % Resistenzen nach 5 s Kampf | derived |
| Hollow Radiance (6664) | AP-Gegner + Wave-Clear | 40 MR, Immolate | derived |
| Spirit Visage (3065) | AP-Gegner, eigene Heilung/Schilde | 50 MR, +25 % Heilung/Schilde auf dich | derived |
| Warmog's (3083) / Heartsteel (3084) vs Resistenzen | HP schlecht gegen %HP-Schaden (Liandry's, BotRK, Vayne W) und gegen Lord Dominik's (Bonus-HP-Strafe). HP gut gegen viel True Damage, wo Resistenzen nicht wirken | derived. Vayne-W-Mechanik **unverified** |
| AP-Hybrid (Liandry's, Riftmaker, Rylai's) vs Full Tank (Sunfire, Unending Despair) | Hybrid, wenn das Team Schaden braucht. Full Tank, wenn das Team genug Schaden hat oder der Gegner viel Burst hat | Item-Texte DD | **unverified** (Coaching-Urteil) |

### Matchups (LA-Amumu, Patch 16.23)
LA-Amumu: „countered most by Olaf, Zaahen & Sion" und „strongest counter to Gragas, Ambessa & Teemo" (verified).

| Matchup | Gegner | Mechanische Begründung | Konfidenz |
|---|---|---|---|
| schwer | Olaf, Zaahen, Sion, Mordekaiser, Fiddlesticks, Elise, Gwen, Shyvana | Olaf ist mit R CC-immun gegen Q/R. Fiddlesticks und Elise sind in frühen Duellen stärker. Gwen ist im W-Nebel unangreifbar. | Liste verified, Begründung **unverified** |
| leicht | Gragas, Ambessa, Teemo, Xin Zhao, Nidalee, Locke, Poppy, Malphite, Volibear, Warwick, Udyr, Viego | Melee-Divers, die in Amumus R reinlaufen. Gegen Auto-Attacks hilft E passiv. | Liste verified, Begründung **unverified** |

Amumu Support (Platz 40 in LA-Tier Support) ist nicht Teil des Trainers.

---

## d) Alarmsignale

Format: **Gegner baut X → bei mir passiert Y → ich muss Z.** Item-Effekte stehen in DD 16.23.1. Z ist eine Coaching-Folgerung (derived), wenn nicht anders markiert.

### Annie Mid (30)

| # | Gegner baut X | Bei mir passiert Y | Ich muss Z | Konf. |
|---|---|---|---|---|
| A1 | Mercury's Treads (3111) | 20 MR + 30 % Tenacity: Stun kürzer, Burst schwächer | Pen-Boots (Spellslinger's) halten. Ab dem 2. MR-Item Void Staff | derived |
| A2 | Chainlaced Crushers (3173) | 25 MR + Magieschild nach Magieschaden | Void Staff priorisieren. Erst kleinen Schaden (Q) für den Schild, dann Burst | derived |
| A3 | Kaenic Rookern (2504) | 80 MR + Magieschild nach 15 s ohne Magieschaden | Void Staff. Schild vor dem All-in mit W/Q abziehen | derived |
| A4 | Force of Nature (4401) | 55 MR, +70 MR nach 8 Magie-Treffern | Void Staff. Burst kurz halten (ein Combo statt Poke) | derived |
| A5 | Banshee's Veil (3102) | Spell Shield blockt nächste Fähigkeit (z. B. Tibbers-Stun) | Mit Q den Schild poppen, dann R. Pyromania-Stacks zählen trotzdem | verified (W-Annie) + derived |
| A6 | Edge of Night (3814) auf AD-Assassine | Spell Shield + 15 Lethality: blockt deinen Stun, er kommt durch | Zhonya's Hourglass | derived |
| A7 | Jak'Sho (6665) | +30 % Armor/MR nach 5 s Kampf | Kurz bursten, nicht lange kämpfen. Void Staff bei mehreren MR-Items | derived |
| A8 | Wit's End (3091) | 45 MR | Zählt als MR-Item für Void Staff | derived |
| A9 | Maw of Malmortius (3156) | 40 MR + Magieschild unter 30 % HP | Zählt als MR-Item. Shadowflame-Exekution wird verzögert | derived |
| A10 | Abyssal Mask (8020) beim Gegner-Tank | 45 MR, 350 HP | Zählt als MR-Item für Void Staff | derived |
| A11 | Hollow Radiance (6664) / Spirit Visage (3065) | 40–50 MR | Zählt als MR-Item. Spirit Visage + Heiler → Antiheal | derived |
| A12 | Youmuu's (3142) / Umbral Glaive (3179) auf Zed/Talon/Kha'Zix | Lethality-Burst auf dich | Seeker's Armguard früh, dann Zhonya's | derived |
| A13 | Voltaic Cyclosword (6699) / Axiom Arc (6696) | Lethality + Burst-Fenster | Zhonya's. Armguard schon als Komponente | derived |
| A14 | Bastionbreaker (2520) | Zusätzlicher True Damage auf Fähigkeiten | Armor allein hilft weniger. Stasis (Zhonya's) bleibt wirksam | derived |
| A15 | Hextech Gunblade (3146) auf Akali | Burst + 10 % Omnivamp | Zhonya's gegen das All-in. Antiheal nur, wenn sie viel heilt | derived / **unverified** |
| A16 | Riftmaker (4633) | Omnivamp bei maximaler Stärke | Oblivion Orb → Morellonomicon | derived |
| A17 | Bloodthirster (3072), Ravenous Hydra (3074), Endless Hunger (2517) | Viel Lifesteal/Omnivamp beim AD-Carry | Oblivion Orb früh, Morellonomicon später | derived |
| A18 | Blade of the Ruined King (3153) | Lifesteal + %HP-Schaden | Antiheal, Zhonya's gegen das All-in | derived |
| A19 | Moonstone Renewer (6617), Echoes of Helia (6620), Redemption (3107) | Enchanter heilt das Team (Soraka/Yuumi/Nami) | Oblivion Orb → Morellonomicon | derived |
| A20 | Mikael's Blessing (3222) | Entfernt deinen Stun vom Ziel | Stun erst nach Mikael's oder auf ein anderes Ziel | derived |
| A21 | Mercurial Scimitar (3139) | Entfernt deinen Stun (außer Airborne) | Kein Konter-Item. Stun erst, wenn QSS benutzt ist | derived |
| A22 | Locket of the Iron Solari (3190) | 290–360 Schild auf Gegner-Team | Burst nach dem Locket-Proc. Kein Konter-Item | derived |
| A23 | Sterak's Gage (3053) | Großer Schild unter 30 % HP | Burst nicht auf Steraks-Träger verschwenden, wenn ein Squishy erreichbar ist | **unverified** |
| A24 | Rabadon's (3089) / Shadowflame (4645) / Luden's Echo (6655) auf Gegner-Mage | Magie-Burst auf dich | Banshee's Veil (40 MR + Spell Shield) | derived |
| A25 | Stormsurge (4646) / Lich Bane (3100) | Magie-Burst | Banshee's Veil oder Zhonya's | derived |
| A26 | Zhonya's Hourglass (3157) beim Gegner | 2,5 s Stasis | Tibbers/Stun nicht in die Stasis werfen. Kein Item nötig | derived |
| A27 | Infinity Edge (3031) + Crit-ADC | Hoher Auto-Attack-Schaden | Zhonya's (Armor + Stasis). Rocketbelt zum Rausdashen. Randuin's ist für Annie kein Standard | **unverified** |
| A28 | Kraken Slayer (6672) / Guinsoo's (3124) auf Vayne/Kog'Maw | Dauer-DPS | Zhonya's. Stun auf den Carry | derived |
| A29 | Thornmail (3075) / Plated Steelcaps (3047) beim Tank | Wounds nur, wenn du ihn anschlägst. Steelcaps nur gegen Angriffe | **Kein Alarm.** Annie macht Magieschaden aus Fähigkeiten | derived |
| A30 | Rylai's (3116) / Serylda's (6694) | Slows | Rocketbelt-Dash nutzen. Kein Konter-Item | **unverified** |

### Amumu Jungle (30)

| # | Gegner baut X | Bei mir passiert Y | Ich muss Z | Konf. |
|---|---|---|---|---|
| M1 | Infinity Edge (3031) | Crits: wenige große Treffer, E passiv hilft weniger | Randuin's Omen (−30 % Crit-Schaden) | derived |
| M2 | Navori (6675), Phantom Dancer (3046), Yun Tal (3032), Collector (6676), Fiendhunter Bolts (2512), Hexoptics (2523) | Crit-Build | Ab 2 Crit-Trägern Randuin's | derived |
| M3 | Immortal Shieldbow (6673) / Stormrazor (3095) | Crit-ADC | Randuin's + Armor | derived |
| M4 | Lord Dominik's Regards (3036) | 35 % Armor Pen + bis 15 % Schaden gegen Bonus-HP | Weniger reine HP (Warmog's/Heartsteel). Armor + Resistenz-Items | derived |
| M5 | Mortal Reminder (3033) | 30 % Armor Pen + Wounds auf dich | Armor bleibt wichtig. Deine Eigenheilung ist reduziert | derived |
| M6 | Black Cleaver (3071) | −6 % Armor pro Stack, bis 30 % | Armor verliert Wert gegen den Träger. Mehr HP oder Frozen Heart | **unverified** |
| M7 | Serylda's Grudge (6694) | 35 % Armor Pen | Wie M4 | derived |
| M8 | Blade of the Ruined King (3153) | %-aktuelle-HP-Schaden + Lifesteal | Armor statt HP. Bramble Vest/Thornmail (er schlägt dich an) | derived |
| M9 | Kraken Slayer (6672) | Bonus-Schaden nach fehlender HP | Armor, Frozen Heart | derived |
| M10 | Guinsoo's (3124), Terminus (3302), Wit's End (3091) | On-Hit-Magieschaden: E passiv blockt nur den physischen Teil | Jak'Sho (gemischte Resistenzen) + Frozen Heart | derived |
| M11 | Statikk Shiv (3087) / Nashor's Tooth (3115) | Gemischter Schaden | Jak'Sho | derived |
| M12 | Liandry's Torment (6653) | 2 % max-HP-Brand pro Sekunde | MR statt HP: Force of Nature / Kaenic Rookern | derived |
| M13 | Bloodletter's Curse (8010) | −7,5 % MR pro Stack, bis 30 % | Mehr MR + HP. Force of Nature (stacking MR) | derived |
| M14 | Void Staff (3135) / Cryptbloom (3137) | 40/30 % Magic Pen | MR + HP mischen (Rookern hat 400 HP + Schild) | derived |
| M15 | Malignance (3118) | Hatefog mit MR-Reduktion nach ihrer R | Nicht im Fog stehen bleiben. MR-Item | derived |
| M16 | Shadowflame (4645) / Rabadon's (3089) / Stormsurge (4646) | Magie-Burst | Kaenic Rookern (Magieschild) oder Mercury's | derived |
| M17 | Luden's Echo (6655) / Blackfire Torch (2503) | Poke + Burst | Kaenic Rookern | derived |
| M18 | Rylai's (3116) | Slow nach jeder Fähigkeit: dein Engage wird gekitet | Engage aus dem Fog. Mercury's gegen CC | **unverified** |
| M19 | Mercurial Scimitar (3139) / Quicksilver Sash (3140) | Entfernt deinen Q/R-Stun | R erst nach QSS. Kein Konter-Item | derived |
| M20 | Mikael's Blessing (3222) | Support entfernt Stun vom Ziel | Mehr Ziele in R treffen | derived |
| M21 | Bloodthirster (3072), Ravenous Hydra (3074), Endless Hunger (2517), Sundered Sky (6610) | Lifesteal/Heilung beim Bruiser | Bramble Vest → Thornmail (sie schlagen dich an) | derived |
| M22 | Riftmaker (4633) / Hextech Gunblade (3146) / Dusk and Dawn (2510) | AP-Bruiser mit Omnivamp | Thornmail reicht nur, wenn sie dich auto-attacken. Sonst MR + Team-Antiheal | **unverified** |
| M23 | Moonstone Renewer (6617), Echoes of Helia (6620), Redemption (3107), Ardent Censer (3504) | Enchanter heilt das Gegner-Team | Thornmail trifft den Enchanter nicht. Antiheal muss vom Team oder aus Oblivion Orb (AP-Hybrid) kommen | derived |
| M24 | Spirit Visage (3065) beim Gegner | +25 % Heilung/Schilde | Antiheal-Priorität steigt | derived |
| M25 | Bastionbreaker (2520) / Umbral Glaive (3179) | True Damage auf Fähigkeiten/Angriffe | Resistenzen wirken nicht auf den True-Teil. HP (Sunfire/Warmog's) | derived |
| M26 | Collector (6676) | Exekution unter 5 % HP | Nicht zu tief dive. Kein Konter-Item | derived |
| M27 | ≥ 3 AD-Gegner im Draft | Viel physischer Schaden | Plated Steelcaps, Thornmail/Frozen Heart/Randuin's | derived |
| M28 | ≥ 3 AP-Gegner im Draft | Viel Magieschaden | Mercury's, Abyssal Mask, Kaenic Rookern/Force of Nature | derived |
| M29 | Gemischter Draft (2/3 oder 3/2) | Beide Schadensarten | Jak'Sho früh | derived |
| M30 | Zhonya's (3157) beim Gegner-Mage | Stasis in deiner R | R-Timing: nicht als Erstes auf den Zhonya's-Träger | derived |

---

## e) Gegner-Pool

Quelle für die 40 meistgespielten Champions pro Rolle: LA-Tier, Patch 16.23, sortiert nach Pick-Rate (verified).
Build-Pfade: LA-Build pro Champion und Lane, Patch 16.23 (verified). „Core" = die drei häufigsten Items nach den Start-Items. „Optionen" = die nächsten 6 einzigartigen Items aus den Spalten 4./5./6. Item und Situational. Mehr Rohdaten in `knowledge/raw/lolalytics-builds-16.23.json`.

Archetyp: Data-Dragon-Tags (verified). Schadensprofil: DD `info.attack` / `info.magic` (verified, grob).
„Heal via Items": Items mit DD-Tag `LifeSteal` oder `SpellVamp` im Core oder in den Optionen (verified). Heilung aus dem Kit (z. B. Soraka, Vladimir, Aatrox, Darius) steht **nicht** in Data Dragon. Das ist **unverified**, bis es aus dem Wiki gezogen ist.

Varianten für den Simulator (Vorschlag): Standard = Core + Optionen 1–3. Situativ = Core + Items aus den Optionen 4–6, passend zu deinem Champion. Die Tank-Variante kommt nur aus Items, die LA-Build für diesen Champion listet.

Pflicht-Testgegner aus der Aufgabe, nicht alle in den Top 40 ihrer Rolle: Kennen (Top Platz 40), Kha'Zix (Jungle), Ekko (Jungle/Mid), Nami (Support), Volibear (Top, **Jungle nicht in den Top 40**), Darius (Top), Akali (Mid/Top), Vayne (Bot), Yuumi (Support), Soraka (Support), Zed (Mid/Jungle). Volibear Jungle muss für das Draft-Beispiel aus Screenshot 2 nachgeladen werden.

### top
| Champion | DDragon-Tags | Atk/Mag | Core | Optionen (4.–6. Item) | Heal via Items |
|---|---|---|---|---|---|
| Garen | Fighter/Tank | 7/1 | Stridebreaker → Berserker's Greaves → Youmuu's Ghostblade | Infinity Edge, Lord Dominik's Regards, Sterak's Gage, Dead Man's Plate, Phantom Dancer, Mortal Reminder | – |
| Yone | Fighter/Assassin | 8/4 | Berserker's Greaves → Blade of The Ruined King → Infinity Edge | Bloodthirster, Death's Dance, Guardian Angel, Wit's End, Immortal Shieldbow, Lord Dominik's Regards | Blade of The Ruined King, Bloodthirster |
| Malphite | Tank/Mage | 5/7 | Plated Steelcaps → Sunfire Aegis → Frozen Heart | Jak'Sho, The Protean, Thornmail, Unending Despair, Randuin's Omen, Kaenic Rookern, Malignance | – |
| Renekton | Fighter/Tank | 8/2 | Eclipse → Black Cleaver → Mercury's Treads | Sterak's Gage, Spear of Shojin, Guardian Angel, Death's Dance, Stridebreaker, Maw of Malmortius | Maw of Malmortius |
| Aatrox | Fighter | 8/3 | Plated Steelcaps → Spear of Shojin → Sundered Sky | Endless Hunger, Serylda's Grudge, Sterak's Gage, Guardian Angel, Eclipse, Death's Dance | Endless Hunger |
| Jax | Fighter | 7/7 | Trinity Force → Mercury's Treads → Sundered Sky | Riftmaker, Sterak's Gage, Zhonya's Hourglass, Guardian Angel, Death's Dance, Blade of The Ruined King | Riftmaker, Blade of The Ruined King |
| Sett | Fighter/Tank | 8/1 | Stridebreaker → Boots of Swiftness → Overlord's Bloodmail | Warmog's Armor, Spear of Shojin, Hullbreaker, Sterak's Gage, Death's Dance, Black Cleaver | – |
| Jayce | Fighter/Marksman | 8/3 | Youmuu's Ghostblade → Boots of Swiftness → Manamune | Bastionbreaker, Voltaic Cyclosword, Edge of Night, Guardian Angel, Serylda's Grudge, Eclipse | – |
| Gangplank | Fighter | 7/4 | Essence Reaver → Gluttonous Greaves → The Collector | Voltaic Cyclosword, Infinity Edge, Lord Dominik's Regards, Guardian Angel, Immortal Shieldbow, Mortal Reminder | Gluttonous Greaves |
| Darius | Fighter/Tank | 9/1 | Youmuu's Ghostblade → Boots of Swiftness → Dead Man's Plate | Sterak's Gage, Spear of Shojin, Death's Dance, Force of Nature, Jak'Sho, The Protean, Stridebreaker | – |
| Mordekaiser | Fighter/Mage | 4/7 | Rylai's Crystal Scepter → Mercury's Treads → Riftmaker | Experimental Hexplate, Liandry's Torment, Spirit Visage, Zhonya's Hourglass, Thornmail, Jak'Sho, The Protean | Riftmaker |
| Irelia | Fighter/Assassin | 7/5 | Blade of The Ruined King → Hullbreaker → Plated Steelcaps | Endless Hunger, Kraken Slayer, Guardian Angel, Death's Dance, Wit's End, Terminus | Blade of The Ruined King, Endless Hunger |
| Camille | Fighter/Assassin | 8/3 | Trinity Force → Ravenous Hydra → Mercury's Treads | Guardian Angel, Spear of Shojin, Sterak's Gage, Death's Dance, Maw of Malmortius, Sundered Sky | Ravenous Hydra, Maw of Malmortius |
| Fiora | Fighter/Assassin | 10/2 | Ravenous Hydra → Trinity Force → Mercury's Treads | Endless Hunger, Death's Dance, Spear of Shojin, Guardian Angel, Maw of Malmortius, Eclipse | Ravenous Hydra, Endless Hunger, Maw of Malmortius |
| Ambessa | Fighter/Assassin | 9/0 | Eclipse → Black Cleaver → Mercury's Treads | Endless Hunger, Death's Dance, Guardian Angel, Spear of Shojin, Voltaic Cyclosword, Maw of Malmortius | Endless Hunger, Maw of Malmortius |
| Gnar | Fighter/Tank | 6/5 | Plated Steelcaps → Trinity Force → Sterak's Gage | Black Cleaver, Wit's End, Thornmail, Randuin's Omen, Guardian Angel, Jak'Sho, The Protean | – |
| K'Sante | Tank/Fighter | 8/7 | Iceborn Gauntlet → Mercury's Treads → Jak'Sho, The Protean | Spirit Visage, Unending Despair, Thornmail, Protoplasm Harness, Kaenic Rookern, Randuin's Omen | – |
| Ornn | Tank | 5/3 | Hollow Radiance → Mercury's Treads → Unending Despair | Frozen Heart, Jak'Sho, The Protean, Protoplasm Harness, Thornmail, Knight's Vow, Randuin's Omen | – |
| Zaahen | Fighter | 8/1 | Trinity Force → Stridebreaker → Mercury's Treads | Endless Hunger, Death's Dance, Guardian Angel, Sterak's Gage, Maw of Malmortius, Black Cleaver | Endless Hunger, Maw of Malmortius |
| Volibear | Fighter/Tank | 7/4 | Dusk and Dawn → Plated Steelcaps → Navori Flickerblade | Death's Dance, Spirit Visage, Zhonya's Hourglass, Thornmail, Riftmaker, Jak'Sho, The Protean | Riftmaker |
| Sion | Tank/Fighter | 5/3 | Plated Steelcaps → Sunfire Aegis → Unending Despair | Overlord's Bloodmail, Titanic Hydra, Jak'Sho, The Protean, Heartsteel, Hollow Radiance, Thornmail | – |
| Dr. Mundo | Tank/Fighter | 5/6 | Heartsteel → Warmog's Armor → Boots of Swiftness | Titanic Hydra, Dead Man's Plate, Overlord's Bloodmail, Spirit Visage, Randuin's Omen, Thornmail | – |
| Pantheon | Fighter/Assassin | 9/3 | Eclipse → Plated Steelcaps → Black Cleaver | Sundered Sky, Voltaic Cyclosword, Lord Dominik's Regards, Edge of Night, Death's Dance, Guardian Angel | – |
| Akali | Assassin | 5/8 | Sorcerer's Shoes → Hextech Gunblade → Shadowflame | Mejai's Soulstealer, Rabadon's Deathcap, Zhonya's Hourglass, Void Staff, Stormsurge, Liandry's Torment | Hextech Gunblade |
| Shen | Tank | 3/3 | Heartsteel → Plated Steelcaps → Titanic Hydra | Bandlepipes, Dusk and Dawn, Unending Despair, Kaenic Rookern, Thornmail, Randuin's Omen | – |
| Olaf | Fighter/Tank | 9/3 | Plated Steelcaps → Stridebreaker → Experimental Hexplate | Fiendhunter Bolts, Death's Dance, Lord Dominik's Regards, Sterak's Gage, Maw of Malmortius, Ravenous Hydra | Maw of Malmortius, Ravenous Hydra |
| Teemo | Marksman/Mage | 5/7 | Statikk Shiv → Gluttonous Greaves → Liandry's Torment | Rabadon's Deathcap, Dusk and Dawn, Shadowflame, Malignance, Zhonya's Hourglass, Nashor's Tooth | Gluttonous Greaves |
| Yasuo | Fighter/Assassin | 8/4 | Berserker's Greaves → Immortal Shieldbow → Infinity Edge | Bloodthirster, Death's Dance, Guardian Angel, Lord Dominik's Regards, Mercurial Scimitar, Blade of The Ruined King | Bloodthirster, Mercurial Scimitar, Blade of The Ruined King |
| Nasus | Fighter/Tank | 7/6 | Plated Steelcaps → Trinity Force → Frozen Heart | Dead Man's Plate, Force of Nature, Jak'Sho, The Protean, Spirit Visage, Thornmail, Iceborn Gauntlet | – |
| Gwen | Fighter | 7/5 | Dusk and Dawn → Shadowflame → Rabadon's Deathcap | Mejai's Soulstealer, Nashor's Tooth, Void Staff, Riftmaker, Banshee's Veil, Zhonya's Hourglass | Riftmaker |
| Cho'Gath | Tank/Mage | 3/7 | Heartsteel → Plated Steelcaps → Sunfire Aegis | Unending Despair, Kaenic Rookern, Jak'Sho, The Protean, Thornmail, Hextech Rocketbelt, Riftmaker | Riftmaker |
| Tryndamere | Fighter/Assassin | 10/2 | Yun Tal Wildarrows → Berserker's Greaves → Lord Dominik's Regards | Endless Hunger, Infinity Edge, Death's Dance, Guardian Angel, Ravenous Hydra, Phantom Dancer | Endless Hunger, Ravenous Hydra |
| Riven | Fighter/Assassin | 8/1 | Eclipse → Ionian Boots of Lucidity → Endless Hunger | Death's Dance, Mortal Reminder, Lord Dominik's Regards, Serylda's Grudge, Guardian Angel, Axiom Arc | Endless Hunger |
| Singed | Tank/Mage | 4/7 | Rylai's Crystal Scepter → Boots of Swiftness → Liandry's Torment | Riftmaker, Protoplasm Harness, Dead Man's Plate, Jak'Sho, The Protean, Mejai's Soulstealer, Force of Nature | Riftmaker |
| Yorick | Fighter/Tank | 6/4 | Trinity Force → Mercury's Treads → Spear of Shojin | Sterak's Gage, Hullbreaker, Thornmail, Spirit Visage, Black Cleaver, Serylda's Grudge | – |
| Kayle | Marksman/Mage | 6/7 | Boots of Swiftness → Nashor's Tooth → Rabadon's Deathcap | Dusk and Dawn, Rylai's Crystal Scepter, Shadowflame, Zhonya's Hourglass, Banshee's Veil, Void Staff | – |
| Illaoi | Fighter/Tank | 8/3 | Black Cleaver → Iceborn Gauntlet → Mercury's Treads | Sterak's Gage, Death's Dance, Spirit Visage, Randuin's Omen, Sundered Sky, Thornmail | – |
| Gragas | Fighter/Mage | 4/6 | Sapphire Crystal → Refillable Potion → Lich Bane | Sorcerer's Shoes, Shadowflame, Imperial Mandate, Rabadon's Deathcap, Cryptbloom, Cosmic Drive | – |
| Urgot | Fighter/Tank | 8/3 | Black Cleaver → Boots of Swiftness → Sterak's Gage | Overlord's Bloodmail, Dead Man's Plate, Kaenic Rookern, Jak'Sho, The Protean, Thornmail, Randuin's Omen | – |
| Kennen | Mage | 6/7 | Hextech Rocketbelt → Shadowflame → Sorcerer's Shoes | Stormsurge, Rabadon's Deathcap, Banshee's Veil, Void Staff, Zhonya's Hourglass, Hextech Gunblade | Hextech Gunblade |

### jungle
| Champion | DDragon-Tags | Atk/Mag | Core | Optionen (4.–6. Item) | Heal via Items |
|---|---|---|---|---|---|
| Wukong | Fighter/Tank | 8/2 | Trinity Force → Black Cleaver → Death's Dance | Guardian Angel, Sterak's Gage, Maw of Malmortius, Sundered Sky, Profane Hydra, Voltaic Cyclosword | Maw of Malmortius |
| Sylas | Mage/Assassin | 3/8 | Hextech Rocketbelt → Riftmaker → Zhonya's Hourglass | Mejai's Soulstealer, Rabadon's Deathcap, Bloodletter's Curse, Shadowflame, Lich Bane, Stormsurge | Riftmaker |
| Viego | Fighter/Assassin | 6/2 | The Collector → Immortal Shieldbow → Lord Dominik's Regards | Guardian Angel, Infinity Edge, Death's Dance, Voltaic Cyclosword, Kraken Slayer, Hubris | – |
| Kha'Zix | Assassin | 9/3 | Umbral Glaive → Voltaic Cyclosword → Bastionbreaker | Endless Hunger, Edge of Night, Guardian Angel, Lord Dominik's Regards, Serylda's Grudge, Hubris | Endless Hunger |
| Qiyana | Assassin | 0/4 | Voltaic Cyclosword → Bastionbreaker → Edge of Night | Axiom Arc, Lord Dominik's Regards, Guardian Angel, Serylda's Grudge, Serpent's Fang, Hubris | – |
| Jarvan IV | Fighter/Tank | 6/3 | Profane Hydra → Voltaic Cyclosword → Bastionbreaker | Guardian Angel, Death's Dance, Maw of Malmortius, Frozen Heart, Black Cleaver, Eclipse | Maw of Malmortius |
| Lee Sin | Fighter/Assassin | 8/3 | Eclipse → Black Cleaver → Death's Dance | Guardian Angel, Voltaic Cyclosword, Edge of Night, Maw of Malmortius, Sterak's Gage, Profane Hydra | Maw of Malmortius |
| Vi | Fighter/Assassin | 8/3 | Trinity Force → Black Cleaver → Death's Dance | Guardian Angel, Sterak's Gage, Lord Dominik's Regards, Immortal Shieldbow, The Collector, Voltaic Cyclosword | – |
| Graves | Marksman | 8/3 | Umbral Glaive → The Collector → Lord Dominik's Regards | Infinity Edge, Black Cleaver, Guardian Angel, Immortal Shieldbow, Bloodthirster, Youmuu's Ghostblade | Bloodthirster |
| Kayn | Fighter/Assassin | 10/1 | Hubris → Voltaic Cyclosword → Lord Dominik's Regards | Axiom Arc, Death's Dance, Serylda's Grudge, Spirit Visage, Guardian Angel, Black Cleaver | – |
| Talon | Assassin | 9/1 | Umbral Glaive → Voltaic Cyclosword → Bastionbreaker | Axiom Arc, Edge of Night, Lord Dominik's Regards, Death's Dance, Serylda's Grudge, Guardian Angel | – |
| Hecarim | Fighter/Tank | 8/4 | Ionian Boots of Lucidity → Spear of Shojin → Endless Hunger | Serylda's Grudge, Death's Dance, Black Cleaver, Sterak's Gage, Guardian Angel, Hubris | Endless Hunger |
| Master Yi | Fighter/Assassin | 10/2 | Kraken Slayer → The Collector → Infinity Edge | Death's Dance, Experimental Hexplate, Lord Dominik's Regards, Guardian Angel, Immortal Shieldbow, Guinsoo's Rageblade | – |
| Jayce | Fighter/Marksman | 8/3 | Voltaic Cyclosword → Bastionbreaker → Edge of Night | Youmuu's Ghostblade, Lord Dominik's Regards, Guardian Angel, Serylda's Grudge, Serpent's Fang, Hubris | – |
| Ekko | Assassin/Mage | 5/7 | Nashor's Tooth → Dusk and Dawn → Rabadon's Deathcap | Mejai's Soulstealer, Shadowflame, Zhonya's Hourglass, Void Staff, Hextech Rocketbelt, Stormsurge | – |
| Cho'Gath | Tank/Mage | 3/7 | Heartsteel → Boots of Swiftness → Dead Man's Plate | Unending Despair, Kaenic Rookern, Jak'Sho, The Protean, Force of Nature, Hextech Rocketbelt, Thornmail | – |
| Naafiri | Assassin/Fighter | 9/0 | Voltaic Cyclosword → Black Cleaver → Death's Dance | Axiom Arc, Edge of Night, Guardian Angel, Serylda's Grudge, Spear of Shojin, Hubris | – |
| Lillia | Fighter/Mage | 0/10 | Liandry's Torment → Riftmaker → Zhonya's Hourglass | Mejai's Soulstealer, Rabadon's Deathcap, Bloodletter's Curse, Rylai's Crystal Scepter, Blackfire Torch, Cosmic Drive | Riftmaker |
| Rengar | Assassin/Fighter | 7/2 | Umbral Glaive → Profane Hydra → Edge of Night | Infinity Edge, Voltaic Cyclosword, Lord Dominik's Regards, Guardian Angel, Serpent's Fang, Hubris | – |
| Shyvana | Fighter/Tank | 8/3 | Trinity Force → Spear of Shojin → Death's Dance | Riftmaker, Sterak's Gage, Jak'Sho, The Protean, Guardian Angel, Kraken Slayer, Dusk and Dawn | Riftmaker |
| Shaco | Assassin | 8/6 | Blackfire Torch → Ionian Boots of Lucidity → Liandry's Torment | Imperial Mandate, The Collector, Rabadon's Deathcap, Cryptbloom, Shadowflame, Guardian Angel | – |
| Nocturne | Fighter/Assassin | 9/2 | Profane Hydra → Axiom Arc → Voltaic Cyclosword | Guardian Angel, The Collector, Lord Dominik's Regards, Death's Dance, Experimental Hexplate, Stridebreaker | – |
| Diana | Fighter/Assassin | 7/8 | Dusk and Dawn → Riftmaker → Zhonya's Hourglass | Mejai's Soulstealer, Rabadon's Deathcap, Liandry's Torment, Shadowflame, Nashor's Tooth, Hextech Rocketbelt | Riftmaker |
| Briar | Fighter/Assassin | 9/3 | The Collector → Titanic Hydra → Lord Dominik's Regards | Death's Dance, Infinity Edge, Guardian Angel, Endless Hunger, Black Cleaver, Blade of The Ruined King | Endless Hunger, Blade of The Ruined King |
| Evelynn | Assassin/Mage | 4/7 | Sorcerer's Shoes → Lich Bane → Mejai's Soulstealer | Rabadon's Deathcap, Shadowflame, Void Staff, Banshee's Veil, Stormsurge, Zhonya's Hourglass | – |
| Elise | Assassin/Mage | 6/7 | Sorcerer's Shoes → Stormsurge → Shadowflame | Mejai's Soulstealer, Rabadon's Deathcap, Zhonya's Hourglass, Lich Bane, Void Staff, Banshee's Veil | – |
| Taliyah | Mage/Support | 1/8 | Sorcerer's Shoes → Blackfire Torch → Shadowflame | Mejai's Soulstealer, Rabadon's Deathcap, Zhonya's Hourglass, Rylai's Crystal Scepter, Luden's Echo, Liandry's Torment | – |
| Bel'Veth | Fighter | 4/7 | Kraken Slayer → Blade of The Ruined King → Death's Dance | Guinsoo's Rageblade, Navori Flickerblade, Guardian Angel, Terminus, Wit's End, Stridebreaker | Blade of The Ruined King |
| Warwick | Fighter/Tank | 9/3 | Stridebreaker → Blade of The Ruined King → Plated Steelcaps | Death's Dance, Sterak's Gage, Spirit Visage, Kraken Slayer, Thornmail, Titanic Hydra | Blade of The Ruined King |
| Zed | Assassin | 9/1 | Voltaic Cyclosword → Ionian Boots of Lucidity → Axiom Arc | Bastionbreaker, Edge of Night, Endless Hunger, Lord Dominik's Regards, Guardian Angel, Serylda's Grudge | Endless Hunger |
| Xin Zhao | Fighter/Tank | 8/3 | Titanic Hydra → Black Cleaver → Death's Dance | Guardian Angel, Riftmaker, Maw of Malmortius, Spirit Visage, Sterak's Gage, Sundered Sky | Riftmaker, Maw of Malmortius |
| Kindred | Marksman | 8/2 | Trinity Force → The Collector → Mercury's Treads | Hexoptics C44, Infinity Edge, Guardian Angel, Lord Dominik's Regards, Rapid Firecannon, Kraken Slayer | – |
| Nidalee | Assassin/Mage | 5/7 | Lich Bane → Sorcerer's Shoes → Hextech Rocketbelt | Mejai's Soulstealer, Rabadon's Deathcap, Zhonya's Hourglass, Void Staff, Shadowflame, Liandry's Torment | – |
| Sejuani | Tank | 5/6 | Heartsteel → Plated Steelcaps → Sunfire Aegis | Unending Despair, Jak'Sho, The Protean, Frozen Heart, Thornmail, Kaenic Rookern, Randuin's Omen | – |
| Zyra | Mage/Support | 4/8 | Sorcerer's Shoes → Liandry's Torment → Shadowflame | Mejai's Soulstealer, Rabadon's Deathcap, Zhonya's Hourglass, Void Staff, Rylai's Crystal Scepter, Blackfire Torch | – |
| Zac | Tank/Fighter | 3/7 | Sunfire Aegis → Ionian Boots of Lucidity → Spirit Visage | Mejai's Soulstealer, Liandry's Torment, Unending Despair, Jak'Sho, The Protean, Hextech Rocketbelt, Thornmail | – |
| Amumu | Tank/Support | 2/8 | Liandry's Torment → Sunfire Aegis → Plated Steelcaps | Abyssal Mask, Jak'Sho, The Protean, Thornmail, Kaenic Rookern, Frozen Heart, Randuin's Omen | – |
| Nunu & Willump | Tank/Mage | 4/7 | Liandry's Torment → Plated Steelcaps → Dead Man's Plate | Spirit Visage, Rabadon's Deathcap, Mejai's Soulstealer, Thornmail, Randuin's Omen, Zhonya's Hourglass | – |
| Fiddlesticks | Mage/Support | 2/9 | Sorcerer's Shoes → Malignance → Shadowflame | Rabadon's Deathcap, Banshee's Veil, Mejai's Soulstealer, Zhonya's Hourglass, Void Staff, Hextech Rocketbelt | – |
| Udyr | Fighter/Tank | 8/4 | Spear of Shojin → Boots of Swiftness → Death's Dance | Sterak's Gage, Experimental Hexplate, Dead Man's Plate, Spirit Visage, Liandry's Torment, Trinity Force | – |

### middle
| Champion | DDragon-Tags | Atk/Mag | Core | Optionen (4.–6. Item) | Heal via Items |
|---|---|---|---|---|---|
| Zed | Assassin | 9/1 | Voltaic Cyclosword → Ionian Boots of Lucidity → Axiom Arc | Edge of Night, Lord Dominik's Regards, Endless Hunger, Guardian Angel, Serylda's Grudge, Bastionbreaker | Endless Hunger |
| Syndra | Mage | 2/9 | Luden's Echo → Sorcerer's Shoes → Stormsurge | Shadowflame, Rabadon's Deathcap, Mejai's Soulstealer, Zhonya's Hourglass, Blackfire Torch, Cosmic Drive | – |
| Akali | Assassin | 5/8 | Sorcerer's Shoes → Hextech Gunblade → Stormsurge | Mejai's Soulstealer, Shadowflame, Zhonya's Hourglass, Rabadon's Deathcap, Void Staff, Lich Bane | Hextech Gunblade |
| Katarina | Assassin/Mage | 4/9 | Dark Seal → Health Potion → Kraken Slayer | Gluttonous Greaves, Terminus, Mejai's Soulstealer, Shadowflame, Death's Dance, Zhonya's Hourglass | Gluttonous Greaves |
| Yone | Fighter/Assassin | 8/4 | Berserker's Greaves → Immortal Shieldbow → Infinity Edge | Death's Dance, Lord Dominik's Regards, Guardian Angel, Bloodthirster, Blade of The Ruined King, Stormrazor | Bloodthirster, Blade of The Ruined King |
| Ekko | Assassin/Mage | 5/7 | Dark Seal → Refillable Potion → Dusk and Dawn | Sorcerer's Shoes, Stormsurge, Mejai's Soulstealer, Rabadon's Deathcap, Shadowflame, Zhonya's Hourglass | – |
| Yasuo | Fighter/Assassin | 8/4 | Berserker's Greaves → Immortal Shieldbow → Infinity Edge | Death's Dance, Lord Dominik's Regards, Guardian Angel, Bloodthirster, Blade of The Ruined King, Stormrazor | Bloodthirster, Blade of The Ruined King |
| Ahri | Mage/Assassin | 3/8 | Blackfire Torch → Sorcerer's Shoes → Lich Bane | Mejai's Soulstealer, Shadowflame, Zhonya's Hourglass, Rabadon's Deathcap, Malignance, Luden's Echo | – |
| Viktor | Mage | 2/10 | Luden's Echo → Sorcerer's Shoes → Lich Bane | Rabadon's Deathcap, Shadowflame, Mejai's Soulstealer, Zhonya's Hourglass, Blackfire Torch, Liandry's Torment | – |
| Sylas | Mage/Assassin | 3/8 | Lich Bane → Sorcerer's Shoes → Shadowflame | Mejai's Soulstealer, Riftmaker, Zhonya's Hourglass, Rabadon's Deathcap, Hextech Rocketbelt, Stormsurge | Riftmaker |
| Twisted Fate | Mage/Marksman | 6/6 | Ionian Boots of Lucidity → Rod of Ages → Lich Bane | Mejai's Soulstealer, Stormsurge, Rapid Firecannon, Shurelya's Battlesong, Zhonya's Hourglass, Rabadon's Deathcap | – |
| Lissandra | Mage | 2/8 | Blackfire Torch → Sorcerer's Shoes → Shadowflame | Mejai's Soulstealer, Rabadon's Deathcap, Zhonya's Hourglass, Malignance, Luden's Echo, Hextech Rocketbelt | – |
| Fizz | Assassin/Fighter | 6/7 | Lich Bane → Sorcerer's Shoes → Stormsurge | Mejai's Soulstealer, Rabadon's Deathcap, Zhonya's Hourglass, Shadowflame, Luden's Echo, Blackfire Torch | – |
| Locke | Assassin/Mage | 6/2 | Lich Bane → Sorcerer's Shoes → Mejai's Soulstealer | Stormsurge, Shadowflame, Zhonya's Hourglass, Rabadon's Deathcap, Void Staff, Banshee's Veil | – |
| Galio | Tank/Mage | 1/6 | Stormsurge → Sorcerer's Shoes → Shadowflame | Rabadon's Deathcap, Imperial Mandate, Mejai's Soulstealer, Zhonya's Hourglass, Hextech Rocketbelt, Hollow Radiance | – |
| Lux | Mage/Support | 2/9 | Luden's Echo → Sorcerer's Shoes → Stormsurge | Mejai's Soulstealer, Rabadon's Deathcap, Shadowflame, Malignance, Zhonya's Hourglass, Void Staff | – |
| LeBlanc | Assassin/Mage | 1/10 | Luden's Echo → Sorcerer's Shoes → Mejai's Soulstealer | Shadowflame, Stormsurge, Rabadon's Deathcap, Banshee's Veil, Cryptbloom, Zhonya's Hourglass | – |
| Orianna | Mage/Support | 4/9 | Blackfire Torch → Sorcerer's Shoes → Hextech Rocketbelt | Mejai's Soulstealer, Rabadon's Deathcap, Cryptbloom, Zhonya's Hourglass, Shadowflame, Luden's Echo | – |
| Vladimir | Mage/Fighter | 2/8 | Stormsurge → Sorcerer's Shoes → Mejai's Soulstealer | Rabadon's Deathcap, Shadowflame, Riftmaker, Void Staff, Liandry's Torment, Cosmic Drive | Riftmaker |
| Kassadin | Assassin/Mage | 3/8 | Dark Seal → Refillable Potion → Rod of Ages | Sorcerer's Shoes, Archangel's Staff, Mejai's Soulstealer, Malignance, Zhonya's Hourglass, Rabadon's Deathcap | – |
| Xerath | Mage/Support | 1/10 | Luden's Echo → Sorcerer's Shoes → Mejai's Soulstealer | Stormsurge, Shadowflame, Rabadon's Deathcap, Horizon Focus, Void Staff, Malignance | – |
| Malzahar | Mage | 2/9 | Sapphire Crystal → Refillable Potion → Blackfire Torch | Sorcerer's Shoes, Rylai's Crystal Scepter, Liandry's Torment, Zhonya's Hourglass, Rabadon's Deathcap, Shadowflame | – |
| Diana | Fighter/Assassin | 7/8 | Stormsurge → Sorcerer's Shoes → Lich Bane | Mejai's Soulstealer, Rabadon's Deathcap, Shadowflame, Zhonya's Hourglass, Hextech Rocketbelt, Dusk and Dawn | – |
| Hwei | Mage/Support | 7/8 | Blackfire Torch → Sorcerer's Shoes → Stormsurge | Shadowflame, Rabadon's Deathcap, Mejai's Soulstealer, Cryptbloom, Liandry's Torment, Zhonya's Hourglass | – |
| Veigar | Mage | 2/10 | Luden's Echo → Sorcerer's Shoes → Rabadon's Deathcap | Stormsurge, Cryptbloom, Zhonya's Hourglass, Banshee's Veil, Void Staff, Rod of Ages | – |
| Annie | Mage/Support | 2/10 | Malignance → Sorcerer's Shoes → Hextech Rocketbelt | Stormsurge, Rabadon's Deathcap, Mejai's Soulstealer, Shadowflame, Zhonya's Hourglass, Luden's Echo | – |
| Aurora | Mage/Assassin | 3/8 | Sorcerer's Shoes → Stormsurge → Shadowflame | Mejai's Soulstealer, Rabadon's Deathcap, Cryptbloom, Void Staff, Luden's Echo, Zhonya's Hourglass | – |
| Azir | Mage/Marksman | 6/8 | Nashor's Tooth → Sorcerer's Shoes → Rabadon's Deathcap | Shadowflame, Banshee's Veil, Zhonya's Hourglass, Void Staff, Mejai's Soulstealer, Dusk and Dawn | – |
| Zoe | Mage | 1/8 | Sorcerer's Shoes → Luden's Echo → Lich Bane | Mejai's Soulstealer, Stormsurge, Shadowflame, Rabadon's Deathcap, Banshee's Veil, Zhonya's Hourglass | – |
| Akshan | Marksman/Assassin | 0/0 | The Collector → Berserker's Greaves → Infinity Edge | Lord Dominik's Regards, Hexoptics C44, Guardian Angel, Rapid Firecannon, Bloodthirster, Immortal Shieldbow | Bloodthirster |
| Taliyah | Mage/Support | 1/8 | Blackfire Torch → Sorcerer's Shoes → Shadowflame | Rabadon's Deathcap, Zhonya's Hourglass, Mejai's Soulstealer, Cryptbloom, Rylai's Crystal Scepter, Liandry's Torment | – |
| Qiyana | Assassin | 0/4 | Voltaic Cyclosword → Ionian Boots of Lucidity → Profane Hydra | Edge of Night, Bastionbreaker, Death's Dance, Lord Dominik's Regards, Guardian Angel, Serylda's Grudge | – |
| Anivia | Mage | 1/10 | Rod of Ages → Mercury's Treads → Malignance | Mejai's Soulstealer, Rabadon's Deathcap, Zhonya's Hourglass, Liandry's Torment, Archangel's Staff, Void Staff | – |
| Irelia | Fighter/Assassin | 7/5 | Blade of The Ruined King → Gluttonous Greaves → Kraken Slayer | Endless Hunger, Death's Dance, Guardian Angel, Wit's End, Hullbreaker, Maw of Malmortius | Blade of The Ruined King, Gluttonous Greaves, Endless Hunger, Maw of Malmortius |
| Vex | Mage | 0/0 | Luden's Echo → Sorcerer's Shoes → Stormsurge | Mejai's Soulstealer, Shadowflame, Zhonya's Hourglass, Rabadon's Deathcap, Blackfire Torch, Void Staff | – |
| Mel | Mage/Support | 2/9 | Blackfire Torch → Ionian Boots of Lucidity → Shadowflame | Mejai's Soulstealer, Cosmic Drive, Cryptbloom, Rabadon's Deathcap, Zhonya's Hourglass, Luden's Echo | – |
| Aurelion Sol | Mage | 2/8 | Rylai's Crystal Scepter → Sorcerer's Shoes → Liandry's Torment | Shadowflame, Blackfire Torch, Bloodletter's Curse, Banshee's Veil, Rabadon's Deathcap, Void Staff | – |
| Talon | Assassin | 9/1 | Hubris → Mercury's Treads → Black Cleaver | Death's Dance, Edge of Night, Lord Dominik's Regards, Guardian Angel, Serylda's Grudge, Youmuu's Ghostblade | – |
| Vel'Koz | Mage/Support | 2/10 | Luden's Echo → Ionian Boots of Lucidity → Shadowflame | Horizon Focus, Banshee's Veil, Mejai's Soulstealer, Rabadon's Deathcap, Blackfire Torch, Zhonya's Hourglass | – |
| Cassiopeia | Mage | 2/9 | Rod of Ages → Boots of Swiftness → Hextech Rocketbelt | Archangel's Staff, Rylai's Crystal Scepter, Rabadon's Deathcap, Zhonya's Hourglass, Liandry's Torment, Void Staff | – |

### bottom
| Champion | DDragon-Tags | Atk/Mag | Core | Optionen (4.–6. Item) | Heal via Items |
|---|---|---|---|---|---|
| Ezreal | Marksman/Mage | 7/6 | Trinity Force → Manamune → Gluttonous Greaves | Endless Hunger, Hextech Gunblade, Spear of Shojin, Serylda's Grudge, Maw of Malmortius, Frozen Heart | Gluttonous Greaves, Endless Hunger, Hextech Gunblade, Maw of Malmortius |
| Xayah | Marksman | 10/1 | Yun Tal Wildarrows → Navori Flickerblade → Berserker's Greaves | Infinity Edge, Bloodthirster, Guardian Angel, Lord Dominik's Regards, Essence Reaver, Mortal Reminder | Bloodthirster |
| Lucian | Marksman/Assassin | 8/3 | Essence Reaver → Navori Flickerblade → Gluttonous Greaves | The Collector, Infinity Edge, Guardian Angel, Lord Dominik's Regards, Black Cleaver, Bloodthirster | Gluttonous Greaves, Bloodthirster |
| Jinx | Marksman | 9/4 | Hexoptics C44 → Runaan's Hurricane → Berserker's Greaves | Phantom Dancer, Infinity Edge, Guardian Angel, Bloodthirster, Lord Dominik's Regards, Yun Tal Wildarrows | Bloodthirster |
| Aphelios | Marksman | 6/1 | The Collector → Infinity Edge → Berserker's Greaves | Phantom Dancer, Immortal Shieldbow, Lord Dominik's Regards, Guardian Angel, Mercurial Scimitar, Bloodthirster | Mercurial Scimitar, Bloodthirster |
| Yunara | Marksman | 9/0 | Yun Tal Wildarrows → Runaan's Hurricane → Gluttonous Greaves | Infinity Edge, Hexoptics C44, Lord Dominik's Regards, Immortal Shieldbow, Guardian Angel, Bloodthirster | Gluttonous Greaves, Bloodthirster |
| Kai'Sa | Marksman/Mage | 8/3 | Kraken Slayer → Guinsoo's Rageblade → Gluttonous Greaves | Phantom Dancer, Dusk and Dawn, Terminus, Nashor's Tooth, Guardian Angel, Zhonya's Hourglass | Gluttonous Greaves |
| Caitlyn | Marksman | 8/2 | The Collector → Infinity Edge → Berserker's Greaves | Phantom Dancer, Hexoptics C44, Lord Dominik's Regards, Rapid Firecannon, Guardian Angel, Mercurial Scimitar | Mercurial Scimitar |
| Jhin | Marksman/Mage | 10/6 | Boots of Swiftness → Hubris → Phantom Dancer | Stormrazor, Infinity Edge, Lord Dominik's Regards, Rapid Firecannon, Guardian Angel, The Collector | – |
| Miss Fortune | Marksman/Mage | 8/5 | Bloodthirster → The Collector → Infinity Edge | Serylda's Grudge, Rapid Firecannon, Guardian Angel, Lord Dominik's Regards, Edge of Night, Hubris | Bloodthirster |
| Smolder | Marksman/Mage | 8/5 | Essence Reaver → Gluttonous Greaves → Infinity Edge | Lord Dominik's Regards, Spear of Shojin, Endless Hunger, Rapid Firecannon, Guardian Angel, Black Cleaver | Gluttonous Greaves, Endless Hunger |
| Draven | Marksman | 9/1 | Bloodthirster → Hexoptics C44 → Infinity Edge | The Collector, Rapid Firecannon, Phantom Dancer, Lord Dominik's Regards, Guardian Angel, Mercurial Scimitar | Bloodthirster, Mercurial Scimitar |
| Ashe | Marksman/Support | 7/2 | Hexoptics C44 → Berserker's Greaves → Phantom Dancer | Infinity Edge, Runaan's Hurricane, Lord Dominik's Regards, Bloodthirster, Immortal Shieldbow, Guardian Angel | Bloodthirster |
| Samira | Marksman/Assassin | 8/3 | The Collector → Infinity Edge → Immortal Shieldbow | Bloodthirster, Lord Dominik's Regards, Guardian Angel, Endless Hunger, Mortal Reminder, Hubris | Bloodthirster, Endless Hunger |
| Tristana | Marksman/Assassin | 9/5 | Yun Tal Wildarrows → Infinity Edge → Berserker's Greaves | Hexoptics C44, Navori Flickerblade, Bloodthirster, Lord Dominik's Regards, Guardian Angel, The Collector | Bloodthirster |
| Corki | Marksman/Mage | 8/6 | Essence Reaver → The Collector → Gluttonous Greaves | Immortal Shieldbow, Infinity Edge, Lord Dominik's Regards, Rapid Firecannon, Guardian Angel, Bloodthirster | Gluttonous Greaves, Bloodthirster |
| Twitch | Marksman/Assassin | 9/3 | The Collector → Berserker's Greaves → Infinity Edge | Runaan's Hurricane, Fiendhunter Bolts, Lord Dominik's Regards, Guardian Angel, Bloodthirster, Yun Tal Wildarrows | Bloodthirster |
| Vayne | Marksman/Assassin | 10/1 | Kraken Slayer → Gluttonous Greaves → Guinsoo's Rageblade | Infinity Edge, Terminus, Lord Dominik's Regards, Experimental Hexplate, Wit's End, Mercurial Scimitar | Gluttonous Greaves, Mercurial Scimitar |
| Sivir | Marksman | 9/1 | Yun Tal Wildarrows → Infinity Edge → Berserker's Greaves | Phantom Dancer, Navori Flickerblade, Lord Dominik's Regards, Bloodthirster, Guardian Angel, Mercurial Scimitar | Bloodthirster, Mercurial Scimitar |
| Kalista | Marksman | 8/4 | Statikk Shiv → Gluttonous Greaves → Guinsoo's Rageblade | Runaan's Hurricane, Terminus, Mercurial Scimitar, Wit's End, Guardian Angel, Jak'Sho, The Protean | Gluttonous Greaves, Mercurial Scimitar |
| Zeri | Marksman | 8/3 | Yun Tal Wildarrows → Runaan's Hurricane → Gluttonous Greaves | Hexoptics C44, Infinity Edge, Guardian Angel, Lord Dominik's Regards, Immortal Shieldbow, Mercurial Scimitar | Gluttonous Greaves, Mercurial Scimitar |
| Varus | Marksman/Mage | 7/4 | Statikk Shiv → Gluttonous Greaves → Guinsoo's Rageblade | Terminus, Dusk and Dawn, Jak'Sho, The Protean, Zhonya's Hourglass, Guardian Angel, Wit's End | Gluttonous Greaves |
| Yasuo | Fighter/Assassin | 8/4 | Berserker's Greaves → Stormrazor → Immortal Shieldbow | Death's Dance, Infinity Edge, Guardian Angel, Bloodthirster, Lord Dominik's Regards, Blade of The Ruined King | Bloodthirster, Blade of The Ruined King |
| Ziggs | Mage | 2/9 | Luden's Echo → Sorcerer's Shoes → Horizon Focus | Shadowflame, Zhonya's Hourglass, Rabadon's Deathcap, Cryptbloom, Banshee's Veil, Blackfire Torch | – |
| Kog'Maw | Marksman/Mage | 8/5 | Guinsoo's Rageblade → Gluttonous Greaves → Navori Flickerblade | Runaan's Hurricane, Terminus, Wit's End, Jak'Sho, The Protean, Blade of The Ruined King, Dusk and Dawn | Gluttonous Greaves, Blade of The Ruined King |
| Viktor | Mage | 2/10 | Blackfire Torch → Lich Bane → Sorcerer's Shoes | Shadowflame, Rabadon's Deathcap, Zhonya's Hourglass, Void Staff, Liandry's Torment, Hextech Rocketbelt | – |
| Mel | Mage/Support | 2/9 | Archangel's Staff → Ionian Boots of Lucidity → Cosmic Drive | Horizon Focus, Shadowflame, Mejai's Soulstealer, Rabadon's Deathcap, Cryptbloom, Zhonya's Hourglass | – |
| Nilah | Fighter/Assassin | 8/4 | The Collector → Infinity Edge → Gluttonous Greaves | Immortal Shieldbow, Navori Flickerblade, Lord Dominik's Regards, Death's Dance, Phantom Dancer, Guardian Angel | Gluttonous Greaves |
| Veigar | Mage | 2/10 | Rod of Ages → Archangel's Staff → Sorcerer's Shoes | Shadowflame, Rabadon's Deathcap, Cryptbloom, Banshee's Veil, Zhonya's Hourglass, Luden's Echo | – |
| Vel'Koz | Mage/Support | 2/10 | Ionian Boots of Lucidity → Blackfire Torch → Horizon Focus | Rabadon's Deathcap, Shadowflame, Mejai's Soulstealer, Zhonya's Hourglass, Luden's Echo, Banshee's Veil | – |
| Swain | Mage/Support | 2/9 | Malignance → Rylai's Crystal Scepter → Mercury's Treads | Riftmaker, Liandry's Torment, Zhonya's Hourglass, Blackfire Torch, Spirit Visage, Frozen Heart | Riftmaker |
| Hwei | Mage/Support | 7/8 | Blackfire Torch → Sorcerer's Shoes → Horizon Focus | Shadowflame, Rabadon's Deathcap, Cryptbloom, Zhonya's Hourglass, Mejai's Soulstealer, Liandry's Torment | – |
| Syndra | Mage | 2/9 | Blackfire Torch → Boots of Swiftness → Cosmic Drive | Cryptbloom, Zhonya's Hourglass, Shadowflame, Rabadon's Deathcap, Banshee's Veil, Luden's Echo | – |
| Katarina | Assassin/Mage | 4/9 | Kraken Slayer → Terminus → Gluttonous Greaves | Experimental Hexplate, Death's Dance, Titanic Hydra, Jak'Sho, The Protean, Blade of The Ruined King, Stridebreaker | Gluttonous Greaves, Blade of The Ruined King |
| Lux | Mage/Support | 2/9 | Luden's Echo → Stormsurge → Sorcerer's Shoes | Mejai's Soulstealer, Rabadon's Deathcap, Shadowflame, Malignance, Zhonya's Hourglass, Void Staff | – |
| Aurelion Sol | Mage | 2/8 | Rylai's Crystal Scepter → Liandry's Torment → Bloodletter's Curse | Mejai's Soulstealer, Banshee's Veil, Void Staff, Shadowflame, Rabadon's Deathcap, Blackfire Torch | – |
| Xerath | Mage/Support | 1/10 | Luden's Echo → Horizon Focus → Sorcerer's Shoes | Mejai's Soulstealer, Stormsurge, Rabadon's Deathcap, Shadowflame, Rylai's Crystal Scepter, Void Staff | – |
| Taliyah | Mage/Support | 1/8 | Blackfire Torch → Boots of Swiftness → Rylai's Crystal Scepter | Zhonya's Hourglass, Rabadon's Deathcap, Shadowflame, Void Staff, Cryptbloom, Luden's Echo | – |
| Karthus | Mage | 2/10 | Blackfire Torch → Stormsurge → Shadowflame | Mejai's Soulstealer, Liandry's Torment, Rabadon's Deathcap, Void Staff, Zhonya's Hourglass, Malignance | – |
| Seraphine | Support/Mage | 0/0 | Blackfire Torch → Ionian Boots of Lucidity → Rylai's Crystal Scepter | Whispering Circlet, Archangel's Staff, Imperial Mandate, Rabadon's Deathcap, Zhonya's Hourglass, Moonstone Renewer | – |

### support
| Champion | DDragon-Tags | Atk/Mag | Core | Optionen (4.–6. Item) | Heal via Items |
|---|---|---|---|---|---|
| Karma | Mage/Support | 1/8 | Ionian Boots of Lucidity → Echoes of Helia → Shurelya's Battlesong | Ardent Censer, Moonstone Renewer, Redemption, Dawncore, Mikael's Blessing, Dream Maker | – |
| Nautilus | Tank/Support | 4/6 | Locket of the Iron Solari → Boots of Swiftness → Protoplasm Harness | Knight's Vow, Bandlepipes, Kaenic Rookern, Thornmail, Celestial Opposition, Solstice Sleigh | – |
| Seraphine | Support/Mage | 0/0 | Echoes of Helia → Ionian Boots of Lucidity → Mikael's Blessing | Whispering Circlet, Redemption, Moonstone Renewer, Rylai's Crystal Scepter, Dream Maker, Zaz'Zak's Realmspike | – |
| Thresh | Support/Tank | 5/6 | Boots of Swiftness → Locket of the Iron Solari → Mikael's Blessing | Knight's Vow, Zeke's Convergence, Bandlepipes, Frozen Heart, Solstice Sleigh, Celestial Opposition | – |
| Alistar | Tank/Support | 6/5 | Boots of Swiftness → Locket of the Iron Solari → Protoplasm Harness | Knight's Vow, Bandlepipes, Zeke's Convergence, Thornmail, Celestial Opposition, Solstice Sleigh | – |
| Lux | Mage/Support | 2/9 | Sorcerer's Shoes → Luden's Echo → Mejai's Soulstealer | Stormsurge, Zhonya's Hourglass, Shadowflame, Rabadon's Deathcap, Zaz'Zak's Realmspike, Malignance | – |
| Leona | Tank/Support | 4/3 | Locket of the Iron Solari → Mercury's Treads → Protoplasm Harness | Knight's Vow, Bandlepipes, Thornmail, Celestial Opposition, Solstice Sleigh, Bloodsong | – |
| Nami | Support/Mage | 4/7 | Ardent Censer → Ionian Boots of Lucidity → Staff of Flowing Water | Echoes of Helia, Shurelya's Battlesong, Moonstone Renewer, Redemption, Dream Maker, Mikael's Blessing | – |
| Lulu | Support/Mage | 4/7 | Ardent Censer → Ionian Boots of Lucidity → Knight's Vow | Shurelya's Battlesong, Moonstone Renewer, Redemption, Dream Maker, Mikael's Blessing, Celestial Opposition | – |
| Blitzcrank | Tank/Support | 4/5 | Boots of Swiftness → Locket of the Iron Solari → Knight's Vow | Shurelya's Battlesong, Bandlepipes, Frozen Heart, Zeke's Convergence, Celestial Opposition, Solstice Sleigh | – |
| Pyke | Support/Assassin | 9/1 | Boots of Swiftness → Youmuu's Ghostblade → Axiom Arc | Umbral Glaive, Voltaic Cyclosword, Maw of Malmortius, Guardian Angel, Edge of Night, Celestial Opposition | Maw of Malmortius |
| Braum | Tank/Support | 3/4 | Knight's Vow → Plated Steelcaps → Bandlepipes | Locket of the Iron Solari, Frozen Heart, Thornmail, Solstice Sleigh, Celestial Opposition, Kaenic Rookern | – |
| Senna | Support/Marksman | 7/6 | Black Cleaver → Boots of Swiftness → Statikk Shiv | Phantom Dancer, Infinity Edge, Rapid Firecannon, Hexoptics C44, Guardian Angel, Bloodsong | – |
| Yuumi | Support/Mage | 5/8 | Ardent Censer → Knight's Vow → Echoes of Helia | Mikael's Blessing, Dawncore, Moonstone Renewer, Whispering Circlet, Dream Maker, Staff of Flowing Water | – |
| Bard | Support/Mage | 4/5 | Dead Man's Plate → Mercury's Treads → Mikael's Blessing | Knight's Vow, Redemption, Bandlepipes, Shurelya's Battlesong, Bloodsong, Locket of the Iron Solari | – |
| Milio | Support/Mage | 2/8 | Ardent Censer → Ionian Boots of Lucidity → Shurelya's Battlesong | Whispering Circlet, Moonstone Renewer, Echoes of Helia, Dawncore, Dream Maker, Mikael's Blessing | – |
| Rakan | Support | 2/8 | Ionian Boots of Lucidity → Zeke's Convergence → Mikael's Blessing | Shurelya's Battlesong, Knight's Vow, Bandlepipes, Locket of the Iron Solari, Celestial Opposition, Solstice Sleigh | – |
| Soraka | Support/Mage | 2/7 | Moonstone Renewer → Boots of Swiftness → Ardent Censer | Dawncore, Redemption, Dream Maker, Celestial Opposition, Mikael's Blessing, Locket of the Iron Solari | – |
| Sona | Support/Mage | 5/8 | Boots of Swiftness → Echoes of Helia → Staff of Flowing Water | Archangel's Staff, Ardent Censer, Whispering Circlet, Dawncore, Bloodsong, Moonstone Renewer | – |
| Janna | Support/Mage | 3/7 | Boots of Swiftness → Shurelya's Battlesong → Mejai's Soulstealer | Ardent Censer, Redemption, Dawncore, Moonstone Renewer, Dream Maker, Solstice Sleigh | – |
| Rell | Tank/Support | 0/0 | Zeke's Convergence → Ionian Boots of Lucidity → Protoplasm Harness | Knight's Vow, Bandlepipes, Locket of the Iron Solari, Thornmail, Celestial Opposition, Solstice Sleigh | – |
| Morgana | Support/Mage | 1/8 | Rylai's Crystal Scepter → Ionian Boots of Lucidity → Imperial Mandate | Blackfire Torch, Liandry's Torment, Rabadon's Deathcap, Morellonomicon, Zaz'Zak's Realmspike, Zhonya's Hourglass | – |
| Zilean | Support/Mage | 2/8 | Ionian Boots of Lucidity → Shurelya's Battlesong → Knight's Vow | Mikael's Blessing, Bandlepipes, Locket of the Iron Solari, Cosmic Drive, Imperial Mandate, Solstice Sleigh | – |
| Swain | Mage/Support | 2/9 | Rylai's Crystal Scepter → Boots of Swiftness → Malignance | Spirit Visage, Unending Despair, Liandry's Torment, Zhonya's Hourglass, Zaz'Zak's Realmspike, Celestial Opposition | – |
| Pantheon | Fighter/Assassin | 9/3 | Boots of Swiftness → Umbral Glaive → Voltaic Cyclosword | Black Cleaver, Sundered Sky, Bloodsong, Eclipse, Serpent's Fang, Celestial Opposition | – |
| Vel'Koz | Mage/Support | 2/10 | Luden's Echo → Boots of Swiftness → Horizon Focus | Banshee's Veil, Shadowflame, Zhonya's Hourglass, Zaz'Zak's Realmspike, Liandry's Torment, Blackfire Torch | – |
| Xerath | Mage/Support | 1/10 | Sorcerer's Shoes → Luden's Echo → Mejai's Soulstealer | Zhonya's Hourglass, Stormsurge, Horizon Focus, Shadowflame, Rabadon's Deathcap, Zaz'Zak's Realmspike | – |
| Zyra | Mage/Support | 4/8 | Sorcerer's Shoes → Liandry's Torment → Rylai's Crystal Scepter | Blackfire Torch, Shadowflame, Zhonya's Hourglass, Malignance, Morellonomicon, Zaz'Zak's Realmspike | – |
| Tahm Kench | Tank/Support | 3/6 | Heartsteel → Boots of Swiftness → Dusk and Dawn | Unending Despair, Spirit Visage, Knight's Vow, Thornmail, Locket of the Iron Solari, Solstice Sleigh | – |
| Neeko | Mage/Support | 1/9 | Ionian Boots of Lucidity → Hextech Rocketbelt → Frozen Heart | Zhonya's Hourglass, Imperial Mandate, Stormsurge, Morellonomicon, Rabadon's Deathcap, Zaz'Zak's Realmspike | – |
| Brand | Mage/Support | 2/9 | Rylai's Crystal Scepter → Boots of Swiftness → Liandry's Torment | Blackfire Torch, Malignance, Zhonya's Hourglass, Bloodletter's Curse, Zaz'Zak's Realmspike, Morellonomicon | – |
| Poppy | Tank/Fighter | 6/2 | Dead Man's Plate → Boots of Swiftness → Protoplasm Harness | Knight's Vow, Bandlepipes, Force of Nature, Celestial Opposition, Locket of the Iron Solari, Bloodsong | – |
| Maokai | Tank/Support | 3/6 | Boots of Swiftness → Bandlepipes → Knight's Vow | Unending Despair, Protoplasm Harness, Spirit Visage, Locket of the Iron Solari, Solstice Sleigh, Celestial Opposition | – |
| Zoe | Mage | 1/8 | Ionian Boots of Lucidity → Luden's Echo → Imperial Mandate | Horizon Focus, Stormsurge, Shadowflame, Mejai's Soulstealer, Zhonya's Hourglass, Zaz'Zak's Realmspike | – |
| Taric | Support/Tank | 4/5 | Locket of the Iron Solari → Ionian Boots of Lucidity → Whispering Circlet | Knight's Vow, Bandlepipes, Winter's Approach, Frozen Heart, Solstice Sleigh, Celestial Opposition | – |
| Sylas | Mage/Assassin | 3/8 | Ionian Boots of Lucidity → Hextech Rocketbelt → Zhonya's Hourglass | Lich Bane, Stormsurge, Riftmaker, Mejai's Soulstealer, Shadowflame, Rabadon's Deathcap | Riftmaker |
| Galio | Tank/Mage | 1/6 | Locket of the Iron Solari → Mercury's Treads → Imperial Mandate | Hollow Radiance, Bandlepipes, Knight's Vow, Thornmail, Celestial Opposition, Solstice Sleigh | – |
| Elise | Assassin/Mage | 6/7 | Ionian Boots of Lucidity → Locket of the Iron Solari → Knight's Vow | Stormsurge, Shadowflame, Zhonya's Hourglass, Void Staff, Mejai's Soulstealer, Banshee's Veil | – |
| LeBlanc | Assassin/Mage | 1/10 | Sorcerer's Shoes → Stormsurge → Mejai's Soulstealer | Banshee's Veil, Shadowflame, Rabadon's Deathcap, Zaz'Zak's Realmspike, Luden's Echo, Zhonya's Hourglass | – |
| Amumu | Tank/Support | 2/8 | Ionian Boots of Lucidity → Zeke's Convergence → Knight's Vow | Abyssal Mask, Bandlepipes, Locket of the Iron Solari, Thornmail, Celestial Opposition, Solstice Sleigh | – |
