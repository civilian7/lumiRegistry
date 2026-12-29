# lumiRegistry

lumiStudio 패키지 목록 · Community package index for lumiStudio

[패키지 검색](https://lumistudio.dev/packages/) · [Browse](https://lumistudio.dev/en/packages/) · [JSON](registry.json)

## 등록 방법

1. [CheckLamp 예제](packages/checklamp/0.5.0.json)를 참고해 공개 GitHub 저장소의 기본 브랜치에 `lumi-package.json`을 작성합니다. 실제 예제가 아니면 example은 생략합니다.
2. 홈페이지 패키지 등록에서 저장소 주소를 입력하거나, 직접 이 저장소에 `packages/<name>/<version>.json`을 추가해 Pull Request를 보냅니다.
3. 검증이 끝나면 관리자가 소유권, 라이선스, 안전성, 호환성을 검토하고 병합합니다. 소스와 실행 파일은 원래 저장소에 둡니다.
4. 새 버전은 새 파일로 제출하세요. 기존 버전의 소스나 의존성을 바꾸지 마세요. 삭제가 필요한 경우 이슈를 열어 주세요.

## Submit a package

Publish a manifest on your default branch or open a pull request adding one version file as above. Use the [sample](packages/checklamp/0.5.0.json) and [validator](package-format.js). Do not edit the generated index. Maintainers review provenance, licensing, compatibility and safety before merging. A listing is not a security guarantee.

- name: lowercase ASCII slug, 1–48 characters. version: stable major.minor.patch.
- title, author, description.ko and description.en are plain text. Use an SPDX license identifier or LicenseRef-Proprietary.
- type: component, library, extension, theme, template, binding, tool.
- category: ui, data, net, graphics, charts, reports, files, tools, other.
- repository: public https://github.com/owner/repo. commit: exact 40-character source revision. entry: relative path to a source file at that revision.
- platforms: ["win64"]. requires.lumistudio: >=x.y.z. dependencies: map of registered names to exact versions.
- Run `node build.mjs` with Node 22+ to validate. The main branch workflow rebuilds registry.json after review and every six hours. Release counts cover the assets of each listed upstream release, not package installations. Upstream releases never change an approved revision.

CheckLamp is an IDE test example from lumiStudio v0.5.0, not a standalone installer. Package licenses remain with their authors.
