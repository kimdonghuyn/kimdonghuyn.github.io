---
title: "Kafka 없이 DB로 잡 큐 만들기"
date: 2026-12-05 11:20:00 +0900
category: database
order: 5
summary: "소비자가 워커 하나뿐인 폐쇄망에 Kafka는 과했습니다. SKIP LOCKED로 잡 큐를 만들고 워커 둘이 같은 잡을 집는 구멍을 막았습니다."
tags: [PostgreSQL, 잡 큐]
roadmap: "SKIP LOCKED로 만드는 DB 잡 큐"
related:
  - "RabbitMQ vs Kafka — 언제 무엇을 쓰나"
  - "Kafka 기본 — 토픽, 파티션, 컨슈머 그룹"
---
개인 프로젝트로 구축형 LMS를 만들 때 일입니다. 강의 영상을 올리면 자막을 뽑고 임베딩을 만들어 AI 튜터가 답하는 기능이 있었고 외부 인터넷이 없는 폐쇄망 납품을 전제로 했습니다.

Kafka를 넣을지 고민했지만 뺐습니다. 배포 하나가 기관 하나고 소비자는 Python 워커 하나뿐입니다. 폐쇄망에 클러스터를 얹으면 납품과 운영 부담이 큽니다. 대신 PostgreSQL의 `FOR UPDATE SKIP LOCKED`로 잡 큐를 만들었습니다.

"요청이 몰려도 버티나"를 점검하다가 워커 2대가 같은 잡을 집는 구멍을 찾았습니다. `UPDATE … WHERE id = (SELECT … FOR UPDATE SKIP LOCKED LIMIT 1) RETURNING`으로 원자적으로 집게 바꾸고 실제 PostgreSQL 커넥션 두 개로 동시에 집는 테스트를 써서 서로 다른 잡을 집는 걸 확인했습니다. 워커가 다시 뜰 때는 자기 worker_id로 RUNNING인 잡만 PENDING으로 돌립니다. 남의 잡은 지금 처리 중일 수 있으니까요.

## 아직 안 된 것

잡 큐에는 리스와 하트비트가 없어서 돌아오지 않는 워커의 잡을 자동으로 회수하지 못하고 재시도 API도 없습니다.
