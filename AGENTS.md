# kimdonghuyn.github.io

개인 블로그(Jekyll, GitHub Pages)와 팀 펫 소개 페이지(`team-pet/`, 정적 파일).

## 실행·검증
- 로컬 빌드: `docker run --rm -v "$PWD":/srv/jekyll -w /srv/jekyll ruby:3.3 sh -c "gem install github-pages --no-document && jekyll build"`
- main 에 푸시하면 GitHub Pages 가 빌드해 https://kimdonghuyn.github.io/ 에 올린다.

## 글 쓰는 법
- 공개 글: `_posts/YYYY-MM-DD-제목.md`. 초안: `_drafts/` (사이트에 올라가지 않는다).
- front matter: `title`, `date`, `category`(`_data/categories.yml` 의 id), `order`(분류 안에서의 순서), `tags`, 로드맵 주제에 해당하면 `roadmap`, 도식이 있으면 `mermaid: true`.
- 글은 프로젝트 소개가 아니라 주제 하나로 쓴다. "이런 고민을 이렇게 풀었다"가 한 편이다. 기관, 회사, 프로젝트 실명은 적지 않는다.
- 글 아래 "관련 개념"은 front matter 의 `related` 목록이다. 값은 `roadmap` 과 같은 규칙으로 적는다.
- 분류마다 `/category/id/` 페이지가 있다(`category/id.html`). 분류를 새로 만들면 `_data/categories.yml` 에 추가하고 같은 이름의 파일도 하나 만든다. "글" 페이지는 분류당 5편까지만 보여 주고 나머지는 분류 페이지로 넘긴다.
- 로드맵은 `_data/roadmap.yml` 에서 채운다. 글이 없어도 `status: studied` 나 `studying` 으로 표시할 수 있다(파일 머리의 설명 참고).
- `roadmap` 값은 `_data/roadmap.yml` 의 주제 문장과 글자까지 같아야 로드맵에 체크가 붙는다.
- 그냥 만들어 본 것(앱, 플러그인, AI 세팅)은 글을 쓰지 않고 `_data/made.yml` 의 해당 묶음에 한 항목을 추가한다. 이름을 누르면 `url` 로 바로 간다. AI 메뉴는 따로 없다.

## 규칙
- `team-pet/` 은 블로그와 무관한 정적 페이지다. 블로그 작업 중에 건드리지 않는다.
- 전화번호와 이메일은 올리지 않는다.
- 글은 본인이 쓴 것만 올린다. AI 가 만든 초안은 `_drafts/` 에 두고 본인이 고쳐서 옮긴다.
- 커밋과 푸시는 사용자가 요청할 때만. 메시지는 한글.

## 함정
- `_data/roadmap.yml` 은 daily-study-bot 의 `lib/topics.js` 에서 옮긴 것이다. 봇 커리큘럼을 바꾸면 여기도 맞춘다.
