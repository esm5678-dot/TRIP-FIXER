# TRIP FIXER 아이폰·안드로이드 리허설

기존 React 여행 화면, 다섯 언어 사전, 사진, CSS를 앱 패키지에 묶습니다. 웹과 앱이 같은 화면을 사용하고, 이동·대기·복귀 판정과 영어 메모 처리는 배포된 서버가 담당합니다. 예행연습 전용 앱 ID는 `app.tripfixer.rehearsal`입니다.

## 첫 실행

프로젝트 루트에서 Node.js 24로 아래 순서대로 실행합니다.

```sh
npm ci
npm ci --prefix mobile
cd mobile
npm run build
```

설치할 플랫폼만 골라 아래 명령을 사용합니다. `cap add`는 새로 받은 저장소에서 해당 플랫폼당 처음 한 번만 실행합니다. 모바일 작업공간의 `android/`, `ios/`는 고정한 Capacitor 버전에서 생성되며 이 리허설에서는 직접 수정하지 않습니다.

| 환경 | 처음 프로젝트를 생성할 때 | IDE에서 열기 |
|---|---|---|
| Android Studio + Android SDK | `npx cap add android` | `npx cap open android` 후 기기나 에뮬레이터에서 **Run** |
| macOS + Xcode | `npx cap add ios` | `npx cap open ios` 후 시뮬레이터 또는 서명 설정한 iPhone에서 **Run** |

앱 화면을 수정한 뒤에는 `npm run sync:android` 또는 `npm run sync:ios`를 실행하고 IDE에서 다시 빌드합니다. 안드로이드 디버그 APK는 `cd android` 후 `./gradlew assembleDebug`로 생성하며 결과 위치는 `app/build/outputs/apk/debug/app-debug.apk`입니다. iOS 시뮬레이터 빌드와 실제 기기 서명·TestFlight 업로드는 각각 따로 검증합니다. [Capacitor 개발 환경](https://capacitorjs.com/docs/getting-started/environment-setup)

## 앱과 서버의 경계

- `entry.jsx`가 웹과 동일한 `RecoveryApp`을 실행합니다. 네이티브 앱에서는 CapacitorHttp를 통해 고정한 HTTPS 서버의 `/api/recover`에만 여행 조건 또는 선택적으로 입력한 메모를 보냅니다. 브라우저는 기존 동일 출처 API를 사용합니다. 네이티브 요청을 위해 서버 CORS를 열 필요가 없습니다. [공식 HTTP API](https://capacitorjs.com/docs/apis/http)
- 개발용 외부 사이트를 웹뷰에 띄우는 설정 없이 `dist/`에서 실행합니다. 네트워크 없이 앱 화면은 열리지만 새 판정·메모 해석에는 연결이 필요합니다. 현장 정보와 이전 결과를 구분하여 실제 기기에서 확인합니다.
- 앱 번들에 OpenAI 키를 넣지 않습니다. 키와 모델 변경은 서버 운영자가 관리합니다. 리허설 서버 주소를 변경하려면 `entry.jsx`의 고정 URL을 공식 운영용 HTTPS 주소로 바꾸고 다시 빌드합니다.
- 메모 해석의 정상·실패, 45분 대기, 후보 없음, 다국어 전환, 앱을 백그라운드에 뒀다가 다시 여는 상황을 두 기기에서 각각 확인합니다. 새 설치 및 삭제 후 재설치도 별도 시험합니다.
- 앱 홈 아이콘은 두 플랫폼 모두 같은 TRIP FIXER 원본을 씁니다. Capacitor 동기화가 끝나면 빌드 도구 sharp가 Android 밀도별 아이콘을 만들고 iOS 단일 아이콘을 복사합니다. 스토어용 스크린샷·앱 이름·서명·배포 식별자·개인정보 표시와 기기별 실사용 검수는 공개 출시 전에 확정합니다. 본선에는 현장 제작 규칙에 따라 새 프로젝트에서 구현합니다.

## 현재 시험 결과

웹 화면과 브리지 모의 시험은 [휴대폰 검수 기록](../docs/final/PHONE-APP-KO.md)에 있다. Android·iOS 설치용 완성 파일은 네이티브 CI가 실제로 성공한 버전에서 내려받는다.
