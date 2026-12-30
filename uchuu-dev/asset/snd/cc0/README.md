# 効果音のもとにした録音（全部 CC0）

`ashi_snd.py`（戦車の履帯、人と敵の足音）と `gare_snd.py`（建物が崩れる音、瓦礫が落ちる音）が、小さく切って使う。ゲームには入れない（ゲームが読むのは、できあがった `uchuu/fp/x/ashi.bin` と `gare.bin`）。

- 取った所：npm の `game-sound-effects` 0.2.6（https://www.npmjs.com/package/game-sound-effects ）。`public/sounds/` の MP3 を、そのまま置いてある
- 使ってよい条件：CC0 1.0（だれでも自由に使え、名前を書く決まりもない）。パッケージの README と LICENSE に「The sounds in public/sounds are CC0 1.0」とある
- 1 つずつの作者の一覧は `more-sounds.json` にあると書かれているが、npm のパッケージには入っていない（確かめていない）。Kenney の物は https://kenney.nl の「Impact Sounds」「RPG Audio」「Sci-fi Sounds」

| もと | 音 |
|---|---|
| Kenney「Impact Sounds」 | footstep_carpet_000、footstep_carpet_001、footstep_carpet_002、footstep_carpet_003、footstep_carpet_004、footstep_concrete_000、footstep_concrete_001、footstep_concrete_002、footstep_concrete_003、footstep_concrete_004、footstep_grass_000、footstep_grass_001、footstep_grass_002、footstep_grass_003、footstep_grass_004、impactPlate_heavy_000、impactPlate_heavy_001、impactPlate_heavy_002、impactPlate_heavy_003、impactPlate_heavy_004、impactPlate_light_000、impactPlate_light_001、impactPlate_light_002、impactPlate_light_003、impactPlate_light_004、impactPlate_medium_000、impactPlate_medium_001、impactPlate_medium_002、impactPlate_medium_003、impactPlate_medium_004、impactPlank_medium_000〜004、impactWood_heavy_000〜004 |
| Kenney「Sci-fi Sounds」 | explosionCrunch_000、explosionCrunch_001、explosionCrunch_003、lowFrequency_explosion_000 |
| Kenney「RPG Audio」 | beltHandle1、beltHandle2、cloth1、cloth2、cloth3、clothBelt、clothBelt2、metalPot1、metalPot2、metalPot3 |
| OpenGameArt に CC0 で出ている録音 | clang-1、clang-2、clang-3、dig-1、ground_slam-1、ground_slam-2、ground_slam-3、ground_slam-4、ground_slam-5、hammer-3、hammer-4、hammer-5、ice-2、ice-3、ice-4、leaves-1、splash-2、splash-3、splash-5、car_crash-1、car_crash-2、wood_chop-3、wood_chop-4、wood_chop-5 |
| Freesound の録音のうち、FSD50K の記録で CC0 とされている物 | gate-1、gate-3、gate-4、tire_skid-4 |
