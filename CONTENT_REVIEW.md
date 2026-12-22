# Ovisphere Content Review

- Generated: 2026-12-21 by `node scripts/check-content-gate.mjs --report`
- Scope: health strings in English, Bengali and Hindi (prefixes: learn, warning, checkin, today, report, signal, kitchen, trackers, tools, games, office, community).
- Current state: **no health text has clinical or native-speaker review yet.** Every entry starts with `needs_review: true`, `reviewed_by: null`, `reviewed_on: null`.

## Option chosen for unreviewed text

1. Screens kept in the production core (Today, Learn, Warning signs, Doctor report, Share a signal) show English text plus a visible draft label: "Draft: not yet reviewed. This health text has not been checked by a doctor or a native speaker. Consider talking to a doctor." The label is translated for Bengali and Hindi, so the screen states that the translation is not yet reviewed.
2. Screens that depend on unreviewed health content and are not in the stable core (Recipe Kitchen, Trackers, Tools, Games, Office, Community, Disguise mode recipes) are hidden behind feature flags (`src/features/flags.ts`) in production. Opening their routes shows "Soon".
3. A doctor/dietitian and native Bengali and Hindi speakers must review each string and update `content/health-text.json` with `reviewed_by`, `reviewed_on` and `needs_review: false` before the draft label and flags are removed.

## Wording rules checked by the gate

- No cure, treatment, prevention or guaranteed-result claims in English health text.
- Warning signs use "Consider talking to a doctor".
- All three languages must have every health key and complete review metadata.

## How to mark a string reviewed

Edit `content/health-text.json` for the language(s) reviewed, for example:

```json
"learn.cycle.body": {
  "surface": "learn",
  "en": { "needs_review": false, "reviewed_by": "Dr Name", "reviewed_on": "2026-12-31" },
  "bn": { "needs_review": true, "reviewed_by": null, "reviewed_on": null },
  "hi": { "needs_review": true, "reviewed_by": null, "reviewed_on": null }
}
```

Then run `pnpm gate:content` and `pnpm content:review`.

## All health strings

Status values: `NEEDS REVIEW` (draft, not checked), `REVIEWED` (reviewer and date set).

| Key | Surface | Shown in production? | English status | Reviewer / date | Bengali status | Reviewer / date | Hindi status | Reviewer / date |
|---|---|---|---|---|---|---|---|---|
| `checkin.cramps` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.cramps.medium` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.cramps.mild` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.cramps.none` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.cramps.strong` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.energy` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.energy.high` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.energy.low` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.energy.okay` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.flow` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.flow.heavy` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.flow.light` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.flow.medium` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.flow.none` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.flow.spotting` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.mood` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.mood.good` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.mood.great` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.mood.low` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.mood.okay` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.noteLabel` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.notePlaceholder` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.save` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.saved` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.sleep` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.sleep.good` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.sleep.okay` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `checkin.sleep.poor` | checkin | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.addVisit` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.blocked` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.directoryNote` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.empty` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.guidelines` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.kind.all` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.kind.asha` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.kind.clinic` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.kind.helpline` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.kind.ngo` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.minorsBlocked` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.noServer` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.offline` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.open` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.openBody` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.padbankTitle` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.pending` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.placeholder` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.report` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.ruralSafe` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.send` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.share` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.stockTitle` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.subtitle` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.tab.asha` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.tab.circles` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.tab.directory` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.tab.padbank` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.title` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.visitNote` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.visits` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.visitsDue` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `community.womenOnly` | community | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.alpona` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.alponaBody` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.alponaClear` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.alponaColors` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.alponaErase` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.alponaHint` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.alponaMirrorOff` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.alponaMirrorOn` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.alponaPainted` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.alponaSave` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.alponaSaved` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.alponaUndo` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.backToGames` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.breakBody` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.breakTitle` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.communityDraft` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.dailyQuiz` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.dailyQuizBody` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.disclaimer` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.fact` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.finish` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.focusSprint` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.focusSprintBody` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.forYou` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.gardenReward` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.goodTry` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.memoryDone` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.memoryHidden` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.memoryMatch` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.memoryMatchBody` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.memoryMoves` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.minutes` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.myth` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.mythBuster` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.mythBusterBody` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.next` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.open` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.openBody` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.pause` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.playAgain` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.proverb` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.proverbBody` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.question` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.reset` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.score` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.start` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.subtitle` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.thanksForPlaying` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.title` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.todayBody` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.todayCta` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.todayTitle` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.wellDone` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.wordPlay` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `games.wordPlayBody` | games | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.all` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.back` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.backToKitchen` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.budget.1` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.budget.2` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.budget.3` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.cookMode` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.diet.egg` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.diet.fish` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.diet.jain` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.diet.veg` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.diet.vegan` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.disclaimer` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.draft` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.empty` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.exitCookMode` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.filterBudget` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.filterDiet` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.filterLifeStage` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.filterSeason` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.filterTime` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.flag.contains-dairy` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.flag.contains-egg` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.flag.contains-fish` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.flag.contains-gluten` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.flag.contains-peanut` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.flag.contains-sesame` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.flag.contains-soy` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.flag.pregnancy-caution` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.ingredients` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.listen` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.minutes` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.missing` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.next` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.notFound` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.open` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.openBody` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.pantryEmpty` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.pantryFind` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.pantryNeedsMore` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.pantryResults` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.pantrySubtitle` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.pantryTitle` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.pauseTimer` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.resetTimer` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.results` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.safety` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.searchPlaceholder` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.season.monsoon` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.season.summer` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.season.winter` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.serves` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.startTimer` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.stepOf` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.steps` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.stop` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.subtitle` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.tabPantry` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.tabRecipes` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.tag.calcium` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.tag.fibre` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.tag.folate` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.tag.iron` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.tag.protein` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.time.20` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.time.30` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.time.45` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.title` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.todayCta` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `kitchen.todayTitle` | kitchen | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `learn.close` | learn | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `learn.cramps.body` | learn | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `learn.cramps.title` | learn | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `learn.cycle.body` | learn | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `learn.cycle.title` | learn | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `learn.doctor.body` | learn | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `learn.doctor.title` | learn | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `learn.intro` | learn | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `learn.iron.body` | learn | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `learn.iron.title` | learn | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `learn.listen` | learn | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `learn.products.body` | learn | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `learn.products.title` | learn | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `learn.read` | learn | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `learn.sleep.body` | learn | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `learn.sleep.title` | learn | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `learn.stop` | learn | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `learn.title` | learn | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.answer0` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.answer1` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.answer2` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.answer3` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.average` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.burnout` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.burnout.fresh` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.burnout.stretched` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.burnout.tired` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.burnoutIntro` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.checklist` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.copied` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.copy` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.invalid` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.leaveCreate` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.leaveDays` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.leaveReason` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.leaveReasonPlaceholder` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.leaveTitle` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.mood` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.moves` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.noServer` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.notAdult` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.offline` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.open` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.openBody` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.orgId` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.pulseBody` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.pulseTitle` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.seeAverage` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.send` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.sent` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.stress` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.subtitle` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.suppressed` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.tabBreaks` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.tabPulse` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.tabRights` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.tips` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `office.title` | office | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.averageCycle` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.checkins` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.checkinsLogged` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.disclaimer` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.empty` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.heading` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.heavyFlow` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.intro` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.irregular` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.madeOn` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.notEnoughCycles` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.notes` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.periods` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.periodsLogged` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.preview` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.regular` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.saved` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.share` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.shareFailed` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.strongCramps` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.summary` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.title` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `report.typicalPeriod` | report | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.activeTitle` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.bright.body` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.bright.label` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.copy` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.copyFailed` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.create` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.expired` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.intro` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.message` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.messageReady` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.noCheckin` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.none` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.recentTitle` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.recipient` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.recipientMissing` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.recipientPlaceholder` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.rest.body` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.rest.label` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.revoke` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.revoked` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.share` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.steady.body` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.steady.label` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.title` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.todayNote` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `signal.todayTitle` | signal | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `today.checkinTitle` | today | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `today.greeting` | today | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `today.irregularChip` | today | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `today.irregularNote` | today | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `today.lastPeriodSaved` | today | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `today.learningBody` | today | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `today.learningProgress` | today | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `today.learningTitle` | today | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `today.loopSubtitle` | today | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `today.loopTitle` | today | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `today.nextPeriodTitle` | today | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `today.periodLengthChip` | today | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `today.predictedNote` | today | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `today.privateBadge` | today | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `today.tipBody` | today | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `today.tipTitle` | today | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.addMonth` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.advancePayout` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.basketCovered` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.basketMissing` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.basketTitle` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.bazaar` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.budget` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.budgetLow` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.budgetMed` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.caution` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.crisis` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.dataNote` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.disclaimer` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.evidence` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.exportPassport` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.festivalTips` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.flow` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.giftBody` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.giftCopied` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.giftCopy` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.giftMessage` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.giftTitle` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.goal` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.heavy` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.insertion` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.light` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.medium` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.members` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.minutes` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.monthly` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.mood.good` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.mood.low` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.mood.none` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.mood.okay` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.moodNone` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.moodTrend` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.nCalcium` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.nIron` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.nProtein` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.never` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.nextPayout` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.no` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.open` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.openBody` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.pDate` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.pLast` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.pMood` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.pStarts` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.pSymptoms` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.passport` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.passportBuild` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.passportEmpty` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.passportNote` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.products` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.recommended` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.remedies` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.routines` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.saveGroup` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.saved` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.savings` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.savingsDefault` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.schemes` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.subtitle` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.thisMonth` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.title` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `tools.yes` | tools | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.card.allergies` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.card.blood` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.card.contact` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.card.medicines` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.card.note` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.disclaimer` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.med.add` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.med.empty` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.med.name` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.med.namePlaceholder` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.med.note` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.med.taken` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.med.tick` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.med.time` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.midlife.hot` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.midlife.joint` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.midlife.logged` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.midlife.mood` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.midlife.save` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.midlife.sleep` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.midlife.summary` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.open` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.openBody` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.pcos.acne` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.pcos.avgCycle` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.pcos.cycle` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.pcos.flag.acne` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.pcos.flag.hair` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.pcos.flag.irregular` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.pcos.flags` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.pcos.hair` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.pcos.logged` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.pcos.save` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.screen.bone-density` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.screen.diabetes` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.screen.mammogram` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.screen.note` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.screen.off` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.screen.on` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.screen.pap-smear` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.screen.thyroid` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.sev.0` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.sev.1` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.sev.2` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.sev.3` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.subtitle` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.tabCard` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.tabMedicines` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.tabMidlife` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.tabPcos` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.tabScreening` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `trackers.title` | trackers | no (flag off) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `warning.emergencyBody` | warning | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `warning.emergencyTitle` | warning | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `warning.heavyFlow` | warning | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `warning.intro` | warning | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `warning.longPeriod` | warning | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `warning.note` | warning | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `warning.personalTitle` | warning | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `warning.sign1` | warning | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `warning.sign2` | warning | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `warning.sign3` | warning | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `warning.sign4` | warning | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `warning.sign5` | warning | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `warning.sign6` | warning | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `warning.sign7` | warning | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `warning.signsTitle` | warning | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |
| `warning.title` | warning | yes | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) | NEEDS REVIEW (draft label) |

Total health strings: 443.
