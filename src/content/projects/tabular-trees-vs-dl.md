---
# headline, results, reproduce, cover는 js-VEGA/tabular-trees-vs-dl의 README와 같은 값이다. 한쪽만 바꾸지 않는다.
title: "트리 vs 딥러닝: Grinsztajn et al. (2022) 축소 재현"
summary: 트리와 FT-Transformer를 회전 전후 데이터에서 비교한 재현
kind: paper
status: done
start: 2026-12-22
end: 2026-12-26
week: W1
term: 2026-winter
headline: "회전 전 데이터에서 트리가 FT-Transformer보다 낫다는 결과는 재현하지 못했다(5개 중 1개, 평균 차이 -0.0024). 무작위로 회전하면 트리가 더 많이 떨어지는 방향은 재현했다(5개 중 4개, 하락 차이 평균 +0.0240)."
results:
  - metric: "1. 회전 전 test accuracy: 트리 - FT-Transformer (0 이상인 데이터 수, 평균)"
    value: "1/5, -0.0024"
    baseline: "기준: 4/5 이상이고 평균 > 0"
    note: 재현하지 못함
  - metric: "2. 회전 후 test accuracy 하락: 트리 - FT-Transformer (0보다 큰 데이터 수, 평균)"
    value: "4/5, +0.0240"
    baseline: "기준: 4/5 이상이고 평균 > 0"
    note: 트리가 회전에 더 약한 방향 재현
  - { metric: "트리, 데이터 5개 평균 (회전 전 → 회전 후)", value: "0.8680 → 0.8174", baseline: "하락 0.0506" }
  - { metric: "FT-Transformer, 데이터 5개 평균 (회전 전 → 회전 후)", value: "0.8704 → 0.8438", baseline: "하락 0.0266" }
  - { metric: "MLP, 데이터 5개 평균 (회전 전 → 회전 후)", value: "0.8526 → 0.8505", baseline: "하락 0.0021", note: 판정에 쓰지 않음 }
cover: ./tabular-trees-vs-dl.png
repo: js-VEGA/tabular-trees-vs-dl
reproduce: |-
  pip install -r requirements.txt
  python -m src.repro_report && python -m src.repro_figure
compute: "위 명령은 저장된 실행 결과 800행에서 집계표와 그림을 다시 만든다. 학습은 트리가 로컬 CPU 약 4분, 신경망이 Colab T4 x1 약 4.4시간"
stack: [Python, PyTorch, scikit-learn, pandas]
papers: [grinsztajn-2022]
featured: true
checks:
  - { claim: "회전 전에는 트리가 FT-Transformer보다 낫다", criterion: "데이터 5개 중 4개 이상", result: "1개, 평균 차이 -0.0024", verdict: "재현 못함", met: false }
  - { claim: "무작위로 회전하면 트리가 더 많이 떨어진다", criterion: "데이터 5개 중 4개 이상", result: "4개, 하락 차이 +0.0240", verdict: "방향 재현", met: true }
---

## 계기
Grinsztajn et al. (2022)은 중간 크기의 정형 데이터에서 트리 모델이 딥러닝보다 낫고, feature를 무작위로 회전하면 순위가 뒤집혀 신경망이 앞선다고 보고했다. 줄인 조건에서도 회전 전 트리 우위와, 트리가 회전에 더 약한 방향이 나오는지 확인한다.

## 방법
1. 논문 벤치마크의 수치 feature 분류 데이터 5개(MagicTelescope, credit, california, house_16H, pol)를 학습 4000행, validation 1000행, test 3000행으로 나눈다. 시드는 2개다.
2. 같은 전처리(정규분위수 변환)를 거친 입력을 그대로 쓰는 조건과, 무작위 직교행렬로 회전한 조건을 만든다.
3. HistGBT, RandomForest, MLP, FT-Transformer를 random search 10회씩 학습한다(총 800회). 설정은 validation accuracy로만 고른다.
4. 결과를 보기 전에 적어 둔 기준 두 개로 판정한다. "트리"는 데이터, 시드, 조건마다 HistGBT와 RandomForest 중 validation accuracy가 높은 쪽이다. 모델 설정과 학습 규칙은 [결정 0002](https://github.com/js-VEGA/tabular-trees-vs-dl/blob/main/docs/decisions/0002-return-to-reproduction.md)에 있다.

`FeatureTokenizer`는 Claude의 안내를 받아 내가 작성했고, `MultiheadAttention`과 MLP, 학습·집계 코드는 Claude Code가 작성했다. 전체 분담은 [README](https://github.com/js-VEGA/tabular-trees-vs-dl#readme)에 있다.

## 배운 점
- 귀납적 편향이 무엇인지 이 논문을 읽으면서 알게 됐다.
- MLP는 입구에서부터 컬럼을 섞기 때문에 회전을 되돌릴 수 있지만, FT-Transformer는 FeatureTokenizer가 컬럼을 하나씩 따로 묶어 두기 때문에 회전에 더 약하다.
- 논문의 결론은 여러 데이터의 평균에서 나온 것이라, 데이터셋 하나하나에서 트리가 항상 이기는 것은 아니다.

## 한계
- 데이터 5개, 시드 2개, 학습 4000행(논문은 최대 10,000행), 모델마다 탐색 10회(논문 벤치마크는 데이터셋마다 약 400회)로 줄였다. 통계적 유의성은 주장하지 않는다.
- 데이터를 고를 때 논문 그림 24(회전 실험의 데이터셋별 결과)를 확인하지 않았다. 결과를 본 뒤 눈으로 읽어 보니, 이 5개의 회전 전 조건에서 트리가 뚜렷하게 높은 것은 california뿐이다. 그래서 기준 1의 실패는 논문 전체 평균의 결론을 반박하지 않는다. 기준 1의 판정은 그대로 "재현하지 못함"이다.
- 회전 하락 차이의 평균은 대부분 pol에서 나왔다(5개 차이의 합 중 약 67%). pol을 뺀 4개 평균은 +0.0100이다.
- 논문 수치와 직접 비교하지 않았고 방향만 판정했다. 신경망 400회 중 56회(14%)는 최대 300 epoch에 닿아서, 더 학습하면 값이 달라질 수 있다.
