# CDK Sample Challenge (Multi Environment)

この問題では、AWS CDK (TypeScript) で複数環境 (`dev` / `stg` / `prod` / `feature`) を同一コードで管理する想定です。

構成は Web / API / DB を分離した 3 スタック構成です。

- `WebStack`: Web層のS3バケット
- `ApiStack`: API層のHTTP API
- `DbStack`: DB層のDynamoDBテーブル

## 課題
現在、`feature` 環境のDBが本番同等の保護設定になっており、検証後に環境を破棄しづらい状態です。

`stacks/db-stack.ts` を編集して、以下を満たしてください。

1. `feature` 環境の `DbStack` のみ、`RemovalPolicy` を `DESTROY` にする
2. `feature` 環境の `DbStack` のみ、`PointInTimeRecovery` を `false` にする
3. `dev` / `stg` / `prod` は `RemovalPolicy.RETAIN` かつ `PointInTimeRecovery=true` を維持する
4. Web/API/DB分離（`WebStack` / `ApiStack` / `DbStack` の分離）はそのまま維持する

## 前提
- 採点では `npm install` 実行後、`npm run build` と `npm test` を実行します。
- テストは CDK のスナップショット/アサーションで検証します。

## ヒント
- `cdk.RemovalPolicy`
- `dynamodb.TableProps.pointInTimeRecovery`
- `DbStack` の `stage` 分岐
