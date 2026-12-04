# @nsite/deployer

Browser-side building blocks for deploying static sites as
[nsites](https://nsite.run): pick and scan files, hash and upload them to Blossom servers,
and publish the signed nostr manifest (kind 15128) that gateways serve from.

This is the logic behind the deployer at [nsite.run/deploy](https://nsite.run/deploy).

## JSR modules

The JSR package ships the framework-independent JavaScript modules only:

| Import                      | Exports                                                                                                                                           |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@nsite/deployer/files`     | `pickDirectory`, `pickArchive`, `readDirectoryHandle`, `extractZip`, `extractTarGz`, `autoExcludeVCS`, `buildFileTree`, `inferMimeType`           |
| `@nsite/deployer/scanner`   | `scanFiles`, `scanFilename`, `scanFileContent`, and the pattern lists they use                                                                   |
| `@nsite/deployer/crypto`    | `hashFile`                                                                                                                                        |
| `@nsite/deployer/upload`    | `buildAuthEvent`, `checkExistence`, `uploadBlobs`, `deleteBlobs`                                                                                  |
| `@nsite/deployer/publish`   | `buildManifest`, `publishManifest`, `publishEmptyManifest`, `publishDeletionEvent`, `publishToRelay`                                             |
| `@nsite/deployer/nostr`     | signers (`createExtensionSigner`, `createNostrConnectSigner`, `connectFromBunkerURI`, anonymous-key helpers), relay and manifest queries, defaults |
| `@nsite/deployer/store`     | `createDeployerStores`, `persistedStore` (Svelte stores)                                                                                          |
| `@nsite/deployer/base36`    | `base36Encode`                                                                                                                                    |

```js
import { hashFile } from "jsr:@nsite/deployer/crypto";
import { uploadBlobs } from "jsr:@nsite/deployer/upload";
```

The Svelte `DeployerWidget` component and the `<nsite-deployer>` custom element live in the
source repository and are not part of the JSR package.

## License

MIT
