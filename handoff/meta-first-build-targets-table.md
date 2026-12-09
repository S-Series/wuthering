> **주의 (2026-12-09 갱신): 이 표의 조건 충족 비교(19/80 → 79/80)와 패널 공효 부분은 더 이상 유효하지 않습니다.** b6a1f8b4의 패널 meta 오버레이는 8e3a1bb0에서 되돌렸고, 패널은 develop(f9703f6c)과 동일하게 arca 기준입니다. 계속 유효한 내용은 브랜트·벨리나 점수 변화뿐입니다. 현재 상태는 [meta-first-build-targets.md](meta-first-build-targets.md) 참고.

## Score diff (35,136 fixed builds: 61 chars x C0/C6 x 2 weapons x 6 cost4 x 8 cost3 pairs x 3 cost1)
- brant: 504/576 rows changed
    m4=critRate m3=fusionBns+fusionBns echo:same (12 rows) e.g. 0/sword004/atkPct: echo 67.137,67.137,67.137 -> 67.137,67.137,67.137 ; final 162,238.7 -> 162,223.7
    m4=critRate m3=fusionBns+atkPct echo:changed (12 rows) e.g. 0/sword004/atkPct: echo 67.137,67.137,67.137 -> 67.137,67.137,57.137 ; final 162,238.7 -> 162,213.7
    m4=critRate m3=atkPct+atkPct echo:changed (12 rows) e.g. 0/sword004/atkPct: echo 67.137,67.137,67.137 -> 67.137,57.137,57.137 ; final 162,238.7 -> 162,203.7
    m4=critRate m3=resonanceBns+fusionBns echo:same (12 rows) e.g. 0/sword004/atkPct: echo 67.137,67.137,67.137 -> 67.137,67.137,67.137 ; final 162,286.7 -> 162,271.7
    m4=critRate m3=resonanceBns+atkPct echo:changed (12 rows) e.g. 0/sword004/atkPct: echo 67.137,67.137,67.137 -> 67.137,67.137,57.137 ; final 162,286.7 -> 162,261.7
    m4=critRate m3=hpPct+hpPct echo:same (12 rows) e.g. 0/sword004/atkPct: echo 67.137,57.137,57.137 -> 67.137,57.137,57.137 ; final 162,218.7 -> 162,203.7
    m4=critRate m3=defPct+resonanceBns echo:same (12 rows) e.g. 0/sword004/atkPct: echo 67.137,57.137,67.137 -> 67.137,57.137,67.137 ; final 162,276.7 -> 162,261.7
    m4=critDmg m3=fusionBns+fusionBns echo:same (12 rows) e.g. 0/sword004/atkPct: echo 67.137,67.137,67.137 -> 67.137,67.137,67.137 ; final 162,238.7 -> 162,223.7
    m4=critDmg m3=fusionBns+atkPct echo:changed (12 rows) e.g. 0/sword004/atkPct: echo 67.137,67.137,67.137 -> 67.137,67.137,57.137 ; final 162,238.7 -> 162,213.7
    m4=critDmg m3=atkPct+atkPct echo:changed (12 rows) e.g. 0/sword004/atkPct: echo 67.137,67.137,67.137 -> 67.137,57.137,57.137 ; final 162,238.7 -> 162,203.7
    m4=critDmg m3=resonanceBns+fusionBns echo:same (12 rows) e.g. 0/sword004/atkPct: echo 67.137,67.137,67.137 -> 67.137,67.137,67.137 ; final 162,286.7 -> 162,271.7
    m4=critDmg m3=resonanceBns+atkPct echo:changed (12 rows) e.g. 0/sword004/atkPct: echo 67.137,67.137,67.137 -> 67.137,67.137,57.137 ; final 162,286.7 -> 162,261.7
    m4=critDmg m3=hpPct+hpPct echo:same (12 rows) e.g. 0/sword004/atkPct: echo 67.137,57.137,57.137 -> 67.137,57.137,57.137 ; final 162,218.7 -> 162,203.7
    m4=critDmg m3=defPct+resonanceBns echo:same (12 rows) e.g. 0/sword004/atkPct: echo 67.137,57.137,67.137 -> 67.137,57.137,67.137 ; final 162,276.7 -> 162,261.7
    m4=healBns m3=fusionBns+fusionBns echo:same (12 rows) e.g. 0/sword004/atkPct: echo 57.137,67.137,67.137 -> 57.137,67.137,67.137 ; final 162,228.7 -> 162,213.7
    m4=healBns m3=fusionBns+atkPct echo:changed (12 rows) e.g. 0/sword004/atkPct: echo 57.137,67.137,67.137 -> 57.137,67.137,57.137 ; final 162,228.7 -> 162,203.7
    m4=healBns m3=atkPct+atkPct echo:changed (12 rows) e.g. 0/sword004/atkPct: echo 57.137,67.137,67.137 -> 57.137,57.137,57.137 ; final 162,228.7 -> 162,193.7
    m4=healBns m3=resonanceBns+fusionBns echo:same (12 rows) e.g. 0/sword004/atkPct: echo 57.137,67.137,67.137 -> 57.137,67.137,67.137 ; final 162,276.7 -> 162,261.7
    m4=healBns m3=resonanceBns+atkPct echo:changed (12 rows) e.g. 0/sword004/atkPct: echo 57.137,67.137,67.137 -> 57.137,67.137,57.137 ; final 162,276.7 -> 162,251.7
    m4=healBns m3=hpPct+hpPct echo:same (12 rows) e.g. 0/sword004/atkPct: echo 57.137,57.137,57.137 -> 57.137,57.137,57.137 ; final 162,208.7 -> 162,193.7
    m4=healBns m3=defPct+resonanceBns echo:same (12 rows) e.g. 0/sword004/atkPct: echo 57.137,57.137,67.137 -> 57.137,57.137,67.137 ; final 162,266.7 -> 162,251.7
    m4=hpPct m3=fusionBns+fusionBns echo:same (12 rows) e.g. 0/sword004/atkPct: echo 57.137,67.137,67.137 -> 57.137,67.137,67.137 ; final 162,228.7 -> 162,213.7
    m4=hpPct m3=fusionBns+atkPct echo:changed (12 rows) e.g. 0/sword004/atkPct: echo 57.137,67.137,67.137 -> 57.137,67.137,57.137 ; final 162,228.7 -> 162,203.7
    m4=hpPct m3=atkPct+atkPct echo:changed (12 rows) e.g. 0/sword004/atkPct: echo 57.137,67.137,67.137 -> 57.137,57.137,57.137 ; final 162,228.7 -> 162,193.7
    m4=hpPct m3=resonanceBns+fusionBns echo:same (12 rows) e.g. 0/sword004/atkPct: echo 57.137,67.137,67.137 -> 57.137,67.137,67.137 ; final 162,276.7 -> 162,261.7
    m4=hpPct m3=resonanceBns+atkPct echo:changed (12 rows) e.g. 0/sword004/atkPct: echo 57.137,67.137,67.137 -> 57.137,67.137,57.137 ; final 162,276.7 -> 162,251.7
    m4=hpPct m3=hpPct+hpPct echo:same (12 rows) e.g. 0/sword004/atkPct: echo 57.137,57.137,57.137 -> 57.137,57.137,57.137 ; final 162,208.7 -> 162,193.7
    m4=hpPct m3=defPct+resonanceBns echo:same (12 rows) e.g. 0/sword004/atkPct: echo 57.137,57.137,67.137 -> 57.137,57.137,67.137 ; final 162,266.7 -> 162,251.7
    m4=atkPct m3=fusionBns+fusionBns echo:same (12 rows) e.g. 0/sword004/atkPct: echo 57.137,67.137,67.137 -> 57.137,67.137,67.137 ; final 162,228.7 -> 162,213.7
    m4=atkPct m3=fusionBns+atkPct echo:changed (12 rows) e.g. 0/sword004/atkPct: echo 57.137,67.137,67.137 -> 57.137,67.137,57.137 ; final 162,228.7 -> 162,203.7
    m4=atkPct m3=atkPct+atkPct echo:changed (12 rows) e.g. 0/sword004/atkPct: echo 57.137,67.137,67.137 -> 57.137,57.137,57.137 ; final 162,228.7 -> 162,193.7
    m4=atkPct m3=resonanceBns+fusionBns echo:same (12 rows) e.g. 0/sword004/atkPct: echo 57.137,67.137,67.137 -> 57.137,67.137,67.137 ; final 162,276.7 -> 162,261.7
    m4=atkPct m3=resonanceBns+atkPct echo:changed (12 rows) e.g. 0/sword004/atkPct: echo 57.137,67.137,67.137 -> 57.137,67.137,57.137 ; final 162,276.7 -> 162,251.7
    m4=atkPct m3=hpPct+hpPct echo:same (12 rows) e.g. 0/sword004/atkPct: echo 57.137,57.137,57.137 -> 57.137,57.137,57.137 ; final 162,208.7 -> 162,193.7
    m4=atkPct m3=defPct+resonanceBns echo:same (12 rows) e.g. 0/sword004/atkPct: echo 57.137,57.137,67.137 -> 57.137,57.137,67.137 ; final 162,266.7 -> 162,251.7
    m4=defPct m3=fusionBns+fusionBns echo:same (12 rows) e.g. 0/sword004/atkPct: echo 57.137,67.137,67.137 -> 57.137,67.137,67.137 ; final 162,228.7 -> 162,213.7
    m4=defPct m3=fusionBns+atkPct echo:changed (12 rows) e.g. 0/sword004/atkPct: echo 57.137,67.137,67.137 -> 57.137,67.137,57.137 ; final 162,228.7 -> 162,203.7
    m4=defPct m3=atkPct+atkPct echo:changed (12 rows) e.g. 0/sword004/atkPct: echo 57.137,67.137,67.137 -> 57.137,57.137,57.137 ; final 162,228.7 -> 162,193.7
    m4=defPct m3=resonanceBns+fusionBns echo:same (12 rows) e.g. 0/sword004/atkPct: echo 57.137,67.137,67.137 -> 57.137,67.137,67.137 ; final 162,276.7 -> 162,261.7
    m4=defPct m3=resonanceBns+atkPct echo:changed (12 rows) e.g. 0/sword004/atkPct: echo 57.137,67.137,67.137 -> 57.137,67.137,57.137 ; final 162,276.7 -> 162,251.7
    m4=defPct m3=hpPct+hpPct echo:same (12 rows) e.g. 0/sword004/atkPct: echo 57.137,57.137,57.137 -> 57.137,57.137,57.137 ; final 162,208.7 -> 162,193.7
    m4=defPct m3=defPct+resonanceBns echo:same (12 rows) e.g. 0/sword004/atkPct: echo 57.137,57.137,67.137 -> 57.137,57.137,67.137 ; final 162,266.7 -> 162,251.7
- verina: 486/576 rows changed
    m4=critRate m3=spectroBns+spectroBns echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 77.409,67.409,67.409 -> 67.409,67.409,67.409 ; final 162,300.6 -> 162,250.6
    m4=critRate m3=spectroBns+atkPct echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 77.409,67.409,67.409 -> 67.409,67.409,67.409 ; final 162,300.6 -> 162,250.6
    m4=critRate m3=atkPct+atkPct echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 77.409,67.409,67.409 -> 67.409,67.409,67.409 ; final 162,300.6 -> 162,250.6
    m4=critRate m3=resonanceBns+resonanceBns echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 77.409,77.409,77.409 -> 67.409,77.409,77.409 ; final 162,387 -> 162,377
    m4=critRate m3=resonanceBns+spectroBns echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 77.409,77.409,67.409 -> 67.409,77.409,67.409 ; final 162,377 -> 162,324.6
    m4=critRate m3=resonanceBns+atkPct echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 77.409,77.409,67.409 -> 67.409,77.409,67.409 ; final 162,377 -> 162,324.6
    m4=critRate m3=hpPct+hpPct echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 77.409,67.409,67.409 -> 67.409,67.409,67.409 ; final 162,300.6 -> 162,250.6
    m4=critRate m3=defPct+resonanceBns echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 77.409,67.409,77.409 -> 67.409,67.409,77.409 ; final 162,377 -> 162,324.6
    m4=critDmg m3=spectroBns+spectroBns echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 77.409,67.409,67.409 -> 67.409,67.409,67.409 ; final 162,300.6 -> 162,250.6
    m4=critDmg m3=spectroBns+atkPct echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 77.409,67.409,67.409 -> 67.409,67.409,67.409 ; final 162,300.6 -> 162,250.6
    m4=critDmg m3=atkPct+atkPct echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 77.409,67.409,67.409 -> 67.409,67.409,67.409 ; final 162,300.6 -> 162,250.6
    m4=critDmg m3=resonanceBns+resonanceBns echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 77.409,77.409,77.409 -> 67.409,77.409,77.409 ; final 162,387 -> 162,377
    m4=critDmg m3=resonanceBns+spectroBns echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 77.409,77.409,67.409 -> 67.409,77.409,67.409 ; final 162,377 -> 162,324.6
    m4=critDmg m3=resonanceBns+atkPct echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 77.409,77.409,67.409 -> 67.409,77.409,67.409 ; final 162,377 -> 162,324.6
    m4=critDmg m3=hpPct+hpPct echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 77.409,67.409,67.409 -> 67.409,67.409,67.409 ; final 162,300.6 -> 162,250.6
    m4=critDmg m3=defPct+resonanceBns echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 77.409,67.409,77.409 -> 67.409,67.409,77.409 ; final 162,377 -> 162,324.6
    m4=healBns m3=spectroBns+spectroBns echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 67.409,67.409,67.409 -> 77.409,67.409,67.409 ; final 162,290.6 -> 162,260.6
    m4=healBns m3=spectroBns+atkPct echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 67.409,67.409,67.409 -> 77.409,67.409,67.409 ; final 162,290.6 -> 162,260.6
    m4=healBns m3=atkPct+atkPct echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 67.409,67.409,67.409 -> 77.409,67.409,67.409 ; final 162,290.6 -> 162,260.6
    m4=healBns m3=resonanceBns+resonanceBns echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 67.409,77.409,77.409 -> 77.409,77.409,77.409 ; final 162,377 -> 162,387
    m4=healBns m3=resonanceBns+spectroBns echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 67.409,77.409,67.409 -> 77.409,77.409,67.409 ; final 162,367 -> 162,334.6
    m4=healBns m3=resonanceBns+atkPct echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 67.409,77.409,67.409 -> 77.409,77.409,67.409 ; final 162,367 -> 162,334.6
    m4=healBns m3=hpPct+hpPct echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 67.409,67.409,67.409 -> 77.409,67.409,67.409 ; final 162,290.6 -> 162,260.6
    m4=healBns m3=defPct+resonanceBns echo:changed (12 rows) e.g. 0/rectifier102/atkPct: echo 67.409,67.409,77.409 -> 77.409,67.409,77.409 ; final 162,367 -> 162,334.6
    m4=hpPct m3=spectroBns+spectroBns echo:same (12 rows) e.g. 0/rectifier102/atkPct: echo 67.409,67.409,67.409 -> 67.409,67.409,67.409 ; final 162,290.6 -> 162,250.6
    m4=hpPct m3=spectroBns+atkPct echo:same (12 rows) e.g. 0/rectifier102/atkPct: echo 67.409,67.409,67.409 -> 67.409,67.409,67.409 ; final 162,290.6 -> 162,250.6
    m4=hpPct m3=atkPct+atkPct echo:same (12 rows) e.g. 0/rectifier102/atkPct: echo 67.409,67.409,67.409 -> 67.409,67.409,67.409 ; final 162,290.6 -> 162,250.6
    m4=hpPct m3=resonanceBns+spectroBns echo:same (6 rows) e.g. 0/rectifier102/atkPct: echo 67.409,77.409,67.409 -> 67.409,77.409,67.409 ; final 162,367 -> 162,324.6
    m4=hpPct m3=resonanceBns+atkPct echo:same (6 rows) e.g. 0/rectifier102/atkPct: echo 67.409,77.409,67.409 -> 67.409,77.409,67.409 ; final 162,367 -> 162,324.6
    m4=hpPct m3=hpPct+hpPct echo:same (12 rows) e.g. 0/rectifier102/atkPct: echo 67.409,67.409,67.409 -> 67.409,67.409,67.409 ; final 162,290.6 -> 162,250.6
    m4=hpPct m3=defPct+resonanceBns echo:same (6 rows) e.g. 0/rectifier102/atkPct: echo 67.409,67.409,77.409 -> 67.409,67.409,77.409 ; final 162,367 -> 162,324.6
    m4=atkPct m3=spectroBns+spectroBns echo:same (12 rows) e.g. 0/rectifier102/atkPct: echo 67.409,67.409,67.409 -> 67.409,67.409,67.409 ; final 162,290.6 -> 162,250.6
    m4=atkPct m3=spectroBns+atkPct echo:same (12 rows) e.g. 0/rectifier102/atkPct: echo 67.409,67.409,67.409 -> 67.409,67.409,67.409 ; final 162,290.6 -> 162,250.6
    m4=atkPct m3=atkPct+atkPct echo:same (12 rows) e.g. 0/rectifier102/atkPct: echo 67.409,67.409,67.409 -> 67.409,67.409,67.409 ; final 162,290.6 -> 162,250.6
    m4=atkPct m3=resonanceBns+spectroBns echo:same (6 rows) e.g. 0/rectifier102/atkPct: echo 67.409,77.409,67.409 -> 67.409,77.409,67.409 ; final 162,367 -> 162,324.6
    m4=atkPct m3=resonanceBns+atkPct echo:same (6 rows) e.g. 0/rectifier102/atkPct: echo 67.409,77.409,67.409 -> 67.409,77.409,67.409 ; final 162,367 -> 162,324.6
    m4=atkPct m3=hpPct+hpPct echo:same (12 rows) e.g. 0/rectifier102/atkPct: echo 67.409,67.409,67.409 -> 67.409,67.409,67.409 ; final 162,290.6 -> 162,250.6
    m4=atkPct m3=defPct+resonanceBns echo:same (6 rows) e.g. 0/rectifier102/atkPct: echo 67.409,67.409,77.409 -> 67.409,67.409,77.409 ; final 162,367 -> 162,324.6
    m4=defPct m3=spectroBns+spectroBns echo:same (12 rows) e.g. 0/rectifier102/atkPct: echo 67.409,67.409,67.409 -> 67.409,67.409,67.409 ; final 162,290.6 -> 162,250.6
    m4=defPct m3=spectroBns+atkPct echo:same (12 rows) e.g. 0/rectifier102/atkPct: echo 67.409,67.409,67.409 -> 67.409,67.409,67.409 ; final 162,290.6 -> 162,250.6
    m4=defPct m3=atkPct+atkPct echo:same (12 rows) e.g. 0/rectifier102/atkPct: echo 67.409,67.409,67.409 -> 67.409,67.409,67.409 ; final 162,290.6 -> 162,250.6
    m4=defPct m3=resonanceBns+spectroBns echo:same (6 rows) e.g. 0/rectifier102/atkPct: echo 67.409,77.409,67.409 -> 67.409,77.409,67.409 ; final 162,367 -> 162,324.6
    m4=defPct m3=resonanceBns+atkPct echo:same (6 rows) e.g. 0/rectifier102/atkPct: echo 67.409,77.409,67.409 -> 67.409,77.409,67.409 ; final 162,367 -> 162,324.6
    m4=defPct m3=hpPct+hpPct echo:same (12 rows) e.g. 0/rectifier102/atkPct: echo 67.409,67.409,67.409 -> 67.409,67.409,67.409 ; final 162,290.6 -> 162,250.6
    m4=defPct m3=defPct+resonanceBns echo:same (6 rows) e.g. 0/rectifier102/atkPct: echo 67.409,67.409,77.409 -> 67.409,67.409,77.409 ; final 162,367 -> 162,324.6
- all other characters: 0 rows changed

## Targets: meta-recommended build (W/M/S = weapon/main/set satisfied, lowercase = not)
| char@C | variant | gauge ER before→after | panel ER before→after | cond before→after | final atk/critDmg before→after |
|---|---|---|---|---|---|
| lily@C0 | (no-arca)43311 | 260→260 | —→— | ---→--- | -→- |
| rover_electro@C0 | (no-arca)43311 | —→125 | —→— | ---→--- | -→- |
| hsin@C0 | 43311-속공 | 125→120 | 125→120 | WmS→WMS | -/269→2583/269 |
| hsin@C0 | 43311-속속 | 125→120 | 125→120 | WmS→WMS | -/269→2269/269 |
| suoming@C0 | (no-arca)43311 | —→125 | —→— | ---→--- | -→- |
| jingran@C0 | 44111-권장 | 125→120 | 125→120 | WmS→WMS | -/313→-/313 |
| qingxiao@C0 | 43311-속공 | 125→125 | 125→125 | WMS→WMS | 2514/261→2514/261 |
| qingxiao@C0 | 43311-공공 | 125→125 | 125→125 | WmS→WMS | -/261→2802/261 |
| suisui@C0 | 33111-권장 | 260→260 | 260→260 | WmS→WMS | -/-→-/- |
| xuanling@C0 | 43311-속속 | 130→125 | 130→125 | WmS→WMS | -/269→2201/269 |
| xuanling@C0 | 43311-속공 | 130→125 | 130→125 | WmS→WMS | -/269→2505/269 |
| lucilla@C0 | 34311-속속 | 0→100 | 0→100 | WmS→WMS | -/269→2225/269 |
| lucilla@C0 | 34311-속공 | 0→100 | 0→100 | WmS→WMS | -/269→2514/269 |
| rebecca@C0 | 43311-속속 | 130→125 | 130→125 | Wms→WMS | -/297→2194/297 |
| rebecca@C0 | 43311-속공 | 130→125 | 130→125 | WMs→WMS | 2554/297→2464/297 |
| lucy@C0 | 43311-속속 | 130→125 | 130→125 | Wms→WMS | -/273.6→2322/273.6 |
| lucy@C0 | 43311-속공 | 130→125 | 130→125 | WMs→WMS | 2828/273.6→2626/273.6 |
| denia@C0 | 43311-속공 | 125→125 | 125→125 | WmS→WMS | -/285→2430/285 |
| denia@C0 | 43311-속속 | 125→125 | 125→125 | WmS→WMS | -/285→2153/285 |
| hiyuki@C0 | 43311-속공 | 125→125 | 125→125 | WmS→WMS | -/269→2709/269 |
| hiyuki@C0 | 43311-속속 | 125→125 | 125→125 | WmS→WMS | -/269→2395/269 |
| sigrika@C0 | 43311-권장 | 150→150 | 150→150 | WmS→WMS | -/273.6→2653/273.6 |
| luuk_herssen@C0 | 34311-속공 | 125→125 | 125→125 | WmS→WMS | -/269→2709/269 |
| luuk_herssen@C0 | 34311-속속 | 125→125 | 125→125 | WmS→WMS | -/269→2395/269 |
| aemeath@C0 | 43311-공공 | 125→125 | 125→125 | WmS→WMS | -/269→2808/269 |
| aemeath@C0 | 43311-속공 | 125→125 | 125→125 | WmS→WMS | -/269→2505/269 |
| mornye@C0 | 43311-권장 | 240→260 | 240→260 | WMS→WMS | -/-→-/- |
| lynae@C0 | 43311-속공 | 130→130 | 130→130 | WmS→WMS | -/269→2514/269 |
| lynae@C0 | 43311-속속 | 130→130 | 130→130 | WmS→WMS | -/269→2225/269 |
| lynae@C1 | 43311-속공 | 130→110 | 130→110 | WmS→WMS | -/269→2514/269 |
| lynae@C1 | 43311-속속 | 130→110 | 130→110 | WmS→WMS | -/269→2225/269 |
| chisa@C0 | 43311-속공 | 130→135 | 130→135 | WmS→WMS | -/269→2645/269 |
| chisa@C0 | 43311-속속 | 130→135 | 130→135 | WmS→WMS | -/269→2364/269 |
| buling@C0 | (no-arca)43311 | —→160 | —→— | ---→--- | -→- |
| qiuyuan@C0 | 43311-속공 | 130→130 | 130→130 | WmS→WMS | -/269→2664/269 |
| qiuyuan@C0 | 43311-속속 | 130→130 | 130→130 | WmS→WMS | -/269→2338/269 |
| galbrena@C0 | 34311-속공 | 120→120 | 120→120 | WMS→WMS | 2664/289.6→2664/289.6 |
| galbrena@C0 | 34311-속속 | 120→120 | 120→120 | WmS→WMS | -/289.6→2338/289.6 |
| iuno@C0 | 43311-속공 | 130→130 | 130→130 | WmS→WMS | -/289→2772/289 |
| iuno@C0 | 43311-속속 | 130→130 | 130→130 | WmS→WMS | -/289→2487/289 |
| iuno@C1 | 43311-속공 | 130→110 | 130→110 | WmS→WMS | -/289→2772/289 |
| iuno@C1 | 43311-속속 | 130→110 | 130→110 | WmS→WMS | -/289→2487/289 |
| augusta@C0 | 43311-속공 | 125→125 | 125→125 | WMS→WMS | 3248/245→3248/245 |
| augusta@C0 | 43311-속속 | 125→125 | 125→125 | WmS→WMS | -/245→2907/245 |
| phrolova@C0 | 43311-속공 | 0→100 | 0→100 | WmS→WMS | -/269→2653/269 |
| phrolova@C0 | 43311-속속 | 0→100 | 0→100 | WmS→WMS | -/269→2346/269 |
| lupa@C0 | 43311-속공 | 120→120 | 120→120 | WMS→WMS | 2541/273.6→2541/273.6 |
| lupa@C0 | 43311-속속 | 120→120 | 120→120 | WmS→WMS | -/273.6→2248/273.6 |
| cartethyia@C0 | 44111-권장 | 120→120 | 120→120 | WMS→WMS | -/269→-/269 |
| cartethyia@C0 | 43111-권장 | 120→120 | 120→120 | wmS→WmS | -/-→-/- |
| cartethyia@C3 | 44111-권장 | 120→120 | 120→120 | WMS→WMS | -/269→-/269 |
| cartethyia@C3 | 43111-권장 | 120→120 | 120→120 | wmS→WMS | -/-→-/- |
| chiaccona@C0 | 43311-속공 | 120→120 | 120→120 | WmS→WMS | -/285→2318/285 |
| chiaccona@C0 | 43311-속속 | 120→120 | 120→120 | WmS→WMS | -/285→2055/285 |
| zani@C0 | 34311-속속 | 130→125 | 130→125 | WmS→WMS | -/273.6→2346/273.6 |
| zani@C0 | 34311-속공 | 130→125 | 130→125 | WMS→WMS | 2653/273.6→2653/273.6 |
| cantarella@C0 | 43311-권장 | 130→130 | 130→130 | WMS→WMS | 2374/297→2374/297 |
| rover_aero@C0 | 43311-권장 | —→130 | —→130 | Wms→WMS | -/225→2530/225 |
| brant@C0 | 43311-권장 | 270→270 | 270→270 | WMS→WMS | 1907/225→1907/225 |
| phoebe@C0 | 43311-권장 | 120→120 | 120→120 | WmS→WMS | -/285→2401/285 |
| roccia@C0 | 43311-권장 | 130→130 | 130→130 | WMS→WMS | 2514/241→2514/241 |
| carlotta@C0 | 43311-권장 | 130→110 | 130→110 | WMS→WMS | 2514/297→2514/297 |
| lumi@C0 | (no-arca)43311 | —→120 | —→— | ---→--- | -→- |
| camellya@C0 | 43311-권장 | 120→120 | 120→120 | WMS→WMS | 2682/241→2682/241 |
| youhu@C0 | (no-arca)43311 | —→200 | —→— | ---→--- | -→- |
| shorekeeper@C0 | 43311-권장 | 240→260 | 240→260 | WmS→WMS | -/-→-/- |
| shorekeeper@C0 | 43111-권장 | 240→260 | 240→260 | WmS→WMS | -/-→-/- |
| shorekeeper@C0 | 43311-권장-fallacy | 240→260 | 230→260 | WmS→WMS | -/-→-/- |
| shorekeeper@C0 | 43111-권장-fallacy | 240→260 | 230→260 | WmS→WMS | -/-→-/- |
| xiangliyao@C0 | 43311-권장 | 120→120 | 120→120 | WmS→WMS | -/285→2505/285 |
| zhezhi@C0 | 43311-권장 | 130→130 | 130→130 | WMS→WMS | 2318/297→2318/297 |
| zhezhi@C1 | 43311-권장 | 130→120 | 130→120 | WMS→WMS | 2318/297→2318/297 |
| changli@C0 | 43311-권장 | 120→120 | 120→120 | WMS→WMS | 2709/273.6→2709/273.6 |
| jinhsi@C0 | 43311-권장 | —→110 | —→110 | WMS→WMS | 2477/225→2477/225 |
| jinhsi@C0 | 44111-권장 | —→110 | —→110 | WMS→WMS | 2307/269→2307/269 |
| yinlin@C0 | 43311-권장 | 120→120 | 120→120 | Wms→WMS | -/269→2266/269 |
| yinlin@C2 | 43311-권장 | 120→110 | 120→110 | Wms→WMS | -/269→2266/269 |
| jiyan@C0 | 43311-권장 | 130→130 | 130→130 | WMS→WMS | 2530/273.6→2530/273.6 |
| rover_havoc@C0 | 43311-권장 | 120→120 | 120→120 | WmS→WMS | -/269→2477/269 |
| rover_spectro@C0 | 43311-권장 | 120→130 | 120→130 | WMs→WMS | 2398/225→2398/225 |
| verina@C0 | 43311-권장 | 220→220 | 220→220 | WmS→WMS | -/-→-/- |
| calcharo@C0 | 43311-권장 | 130→130 | 130→130 | wmS→WMS | -/285→2530/285 |
| calcharo@C2 | 43311-권장 | 130→110 | 130→110 | wmS→WMS | -/285→2530/285 |
| encore@C0 | 43311-권장 | 120→120 | 120→120 | wMS→WMS | 2319/225→2319/225 |
| encore@C2 | 43311-권장 | 120→110 | 120→110 | wMS→WMS | 2319/225→2319/225 |
| jianxin@C0 | (no-arca)43311 | —→130 | —→— | ---→--- | -→- |
| lingyang@C0 | 43311-권장 | 120→120 | 120→120 | wMS→WMS | 2653/273.6→2653/273.6 |
| sanhua@C0 | (no-arca)43311 | —→100 | —→— | ---→--- | -→- |
| baizhi@C0 | (no-arca)43311 | —→200 | —→— | ---→--- | -→- |
| chixia@C0 | (no-arca)43311 | —→120 | —→— | ---→--- | -→- |
| mortefi@C0 | (no-arca)43311 | —→120 | —→— | ---→--- | -→- |
| yuanwu@C0 | (no-arca)43311 | —→150 | —→— | ---→--- | -→- |
| yangyang@C0 | (no-arca)43311 | —→150 | —→— | ---→--- | -→- |
| aalto@C0 | (no-arca)43311 | —→130 | —→— | ---→--- | -→- |
| taoqi@C0 | (no-arca)43311 | —→130 | —→— | ---→--- | -→- |
| danjin@C0 | (no-arca)43311 | —→120 | —→— | ---→--- | -→- |

## After: meta-recommended builds that still fail a condition
- cartethyia@C0 43111-권장 WmS

## final atk/critDmg target shifts for the meta-recommended build
- hsin@C0 43311-속공: -/269 -> 2583/269
- hsin@C0 43311-속속: -/269 -> 2269/269
- qingxiao@C0 43311-공공: -/261 -> 2802/261
- xuanling@C0 43311-속속: -/269 -> 2201/269
- xuanling@C0 43311-속공: -/269 -> 2505/269
- lucilla@C0 34311-속속: -/269 -> 2225/269
- lucilla@C0 34311-속공: -/269 -> 2514/269
- rebecca@C0 43311-속속: -/297 -> 2194/297
- rebecca@C0 43311-속공: 2554/297 -> 2464/297
- lucy@C0 43311-속속: -/273.6 -> 2322/273.6
- lucy@C0 43311-속공: 2828/273.6 -> 2626/273.6
- denia@C0 43311-속공: -/285 -> 2430/285
- denia@C0 43311-속속: -/285 -> 2153/285
- hiyuki@C0 43311-속공: -/269 -> 2709/269
- hiyuki@C0 43311-속속: -/269 -> 2395/269
- sigrika@C0 43311-권장: -/273.6 -> 2653/273.6
- luuk_herssen@C0 34311-속공: -/269 -> 2709/269
- luuk_herssen@C0 34311-속속: -/269 -> 2395/269
- aemeath@C0 43311-공공: -/269 -> 2808/269
- aemeath@C0 43311-속공: -/269 -> 2505/269
- lynae@C0 43311-속공: -/269 -> 2514/269
- lynae@C0 43311-속속: -/269 -> 2225/269
- lynae@C1 43311-속공: -/269 -> 2514/269
- lynae@C1 43311-속속: -/269 -> 2225/269
- chisa@C0 43311-속공: -/269 -> 2645/269
- chisa@C0 43311-속속: -/269 -> 2364/269
- qiuyuan@C0 43311-속공: -/269 -> 2664/269
- qiuyuan@C0 43311-속속: -/269 -> 2338/269
- galbrena@C0 34311-속속: -/289.6 -> 2338/289.6
- iuno@C0 43311-속공: -/289 -> 2772/289
- iuno@C0 43311-속속: -/289 -> 2487/289
- iuno@C1 43311-속공: -/289 -> 2772/289
- iuno@C1 43311-속속: -/289 -> 2487/289
- augusta@C0 43311-속속: -/245 -> 2907/245
- phrolova@C0 43311-속공: -/269 -> 2653/269
- phrolova@C0 43311-속속: -/269 -> 2346/269
- lupa@C0 43311-속속: -/273.6 -> 2248/273.6
- chiaccona@C0 43311-속공: -/285 -> 2318/285
- chiaccona@C0 43311-속속: -/285 -> 2055/285
- zani@C0 34311-속속: -/273.6 -> 2346/273.6
- rover_aero@C0 43311-권장: -/225 -> 2530/225
- phoebe@C0 43311-권장: -/285 -> 2401/285
- xiangliyao@C0 43311-권장: -/285 -> 2505/285
- yinlin@C0 43311-권장: -/269 -> 2266/269
- yinlin@C2 43311-권장: -/269 -> 2266/269
- rover_havoc@C0 43311-권장: -/269 -> 2477/269
- calcharo@C0 43311-권장: -/285 -> 2530/285
- calcharo@C2 43311-권장: -/285 -> 2530/285