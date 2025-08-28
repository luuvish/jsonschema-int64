# JSON Schema int64 처리 문제 테스트

이 프로젝트는 Python과 JavaScript에서 JSON Schema의 int64 값을 처리할 때 발생하는 문제를 보여주는 예제입니다.

## 문제 설명

### JavaScript의 숫자 정밀도 제한
JavaScript는 모든 숫자를 64비트 부동소수점(double)으로 저장합니다. 이로 인해:
- 안전하게 표현 가능한 정수 범위: `-2^53 + 1` ~ `2^53 - 1` (±9,007,199,254,740,991)
- int64 범위: `-2^63` ~ `2^63 - 1` (±9,223,372,036,854,775,807)
- **int64의 최댓값/최솟값은 JavaScript에서 정밀도를 잃습니다!**

### Python의 int64 처리
Python은 임의 정밀도 정수를 지원하므로 int64 값을 문제없이 처리할 수 있습니다.

## 설치 방법

### Python 의존성 설치
```bash
pip install -r requirements.txt
```

### JavaScript 의존성 설치
```bash
npm install
```

## 실행 방법

### Python 테스트 실행
```bash
python3 test_python.py
```

### JavaScript 테스트 실행
```bash
node test_javascript.js
```

### 모든 테스트 실행
```bash
npm test
```

## 테스트 결과 예상

### Python
- ✅ 모든 int64 값이 정확하게 처리됨
- ✅ JSON 직렬화/역직렬화 시 값이 보존됨
- ✅ 최대/최소 int64 값도 문제없이 처리

### JavaScript
- ✅ Safe Integer 범위 내의 값은 정상 처리
- ❌ `2^53` 이상의 값은 정밀도 손실 발생
- ❌ int64 최댓값(9223372036854775807)이 9223372036854776000으로 변환됨
- ❌ int64 최솟값(-9223372036854775808)이 -9223372036854776000으로 변환됨

## 해결 방법

### JavaScript에서 큰 정수 처리하기

1. **문자열로 저장**: 큰 정수를 문자열로 저장하고 필요시 BigInt로 변환
```javascript
const largeInt = "9223372036854775807";
const bigIntValue = BigInt(largeInt);
```

2. **BigInt 사용**: ES2020의 BigInt 타입 활용
```javascript
const maxInt64 = 9223372036854775807n;
```

3. **특수 라이브러리 사용**: json-bigint 같은 라이브러리로 JSON 파싱
```javascript
const JSONbig = require('json-bigint');
const parsed = JSONbig.parse('{"value": 9223372036854775807}');
```

## 주의사항

1. **API 통신**: REST API에서 큰 정수를 주고받을 때는 문자열로 전송하는 것을 고려
2. **데이터베이스**: int64 값을 JavaScript로 가져올 때 정밀도 손실 주의
3. **JSON Schema 검증**: JavaScript에서는 int64 format이 있어도 정밀도 문제는 해결되지 않음
4. **타입스크립트**: TypeScript도 JavaScript의 number 타입 제한을 그대로 가짐