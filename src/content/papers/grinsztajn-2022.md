---
title: "Why do tree-based models still outperform deep learning on tabular data?"
authors: Grinsztajn et al.
venue: NeurIPS 2022
year: 2022
arxiv: "2207.08815"
url: https://arxiv.org/abs/2207.08815
area: [tabular]
read: 2026-12-20
week: W1
oneLine: 중간 크기 정형 데이터에서는 트리가 딥러닝보다 낫고, 그 이유는 귀납적 편향에 있다
reproduced: true
builds_on: []
---

## 한 줄 요약
정형 데이터셋 45개에서 트리 모델과 딥러닝을 같은 탐색 예산으로 비교해, 학습 데이터 약 1만 행 규모에서 트리가 앞선다는 것을 보이고 그 이유를 귀납적 편향의 차이로 설명한 논문이다.

## 사전 지식
- 귀납적 편향이 무엇인지 이 논문을 읽으면서 알게 됐다.
- 정형 데이터 전용 딥러닝 연구가 왜 활발한지 궁금했다. 트리는 미분이 되지 않아 딥러닝 블록과 함께 학습하기 어렵다는 제약이 그 이유였다.

## 문제 설정
- 정형 데이터에는 정해진 벤치마크가 없어서, 새 모델이 트리를 이겼다는 주장을 믿기 어려웠다.

## 핵심 아이디어
- 데이터를 일부러 변형해 모델 사이의 격차가 어떻게 변하는지 본다.
- 신경망은 불규칙한 함수를 배우기 어려워하고, MLP 계열은 쓸모없는 feature에 더 약하다.
- feature를 무작위로 회전하면 순위가 뒤집혀 신경망이 트리보다 앞선다.

## 기여점
- 저자: 정형 데이터 벤치마크, 탐색 비용까지 고려한 비교, 격차의 원인을 찾는 실험.
- 내가 보기에: 트리가 낫다는 결과보다, 왜 정형 데이터를 MLP로 다루기 어려운지를 보여 준 점이 크다.

## 실험
- 학습 데이터는 최대 10,000행이고, 데이터셋마다 약 400회의 random search를 했다.
- 비교 대상은 XGBoost, RandomForest 같은 트리와 MLP, ResNet, FT-Transformer, SAINT다.

## 한계점
- 결론은 중간 크기의 데이터에 대한 것이다. 100만 행 같은 규모에 그대로 적용하려면 따로 비교해야 한다.
- 여러 데이터의 평균에서 나온 결론이라, 데이터셋 하나하나에서 트리가 항상 이기는 것은 아니다.

## 내 재현
- 데이터 5개, 시드 2개, 학습 4,000행, 모델마다 탐색 10회로 줄여서 했다. 기준은 결과를 보기 전에 정했다.
- 회전 전에 트리가 FT-Transformer보다 낫다는 결과는 재현하지 못했다(5개 중 1개, 평균 차이 -0.0024). 논문 그림 24를 보면 이 5개는 논문에서도 california만 트리가 뚜렷하게 높다.
- 회전하면 트리가 더 많이 떨어지는 방향은 재현했다(5개 중 4개, 하락 차이 평균 +0.0240).
- MLP는 입구에서부터 컬럼을 섞기 때문에 회전을 되돌릴 수 있지만, FT-Transformer는 FeatureTokenizer가 컬럼을 하나씩 따로 묶어 두기 때문에 회전에 더 약하다.

## 다음에 읽을 것
- Attention Is All You Need (Vaswani et al., 2017)
- Revisiting Deep Learning Models for Tabular Data (Gorishniy et al., 2021): FT-Transformer 원 논문. 구현만 해 보고 아직 읽지 않았다.
