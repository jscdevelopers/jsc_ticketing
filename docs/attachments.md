# Documents, photos and camera

- In **New ticket**, use **Documents and photos** before submitting. On an existing open ticket, use the same controls under **Files**, followed by **Upload selected files**.
- **Choose documents or photos** selects several files. Review the filenames, image thumbnails and per-file classification. Remove an unwanted selection with its labelled remove button.
- Up to ten files may be queued at a time, each nonempty and at most **5 MiB**. Supported formats: PDF, DOCX, XLSX, PPTX, PNG, JPEG, WebP, UTF-8 text and CSV. Export older Office, macro-enabled, encrypted or HEIC files to a supported format first.
- New-ticket submission creates the request, associates its selected files with that reference and uploads them individually. A failed upload does not recreate the ticket or discard the remaining queue. Open that reference and use **Upload selected files** to retry.
- The upload key and expected version are retained per pending file. A retry after a lost attachment response replays the accepted operation instead of creating another attachment. A version conflict refreshes the expected ticket version before one retry.

## Take a photo

1. Choose **Use camera** and approve the browser's camera request.
2. Frame the fault, asset label or document. Choose **Capture photo**.
3. Review the still image. **Retake** starts a new preview; **Use photo** adds the JPEG to the queue. **Cancel**, Close or Escape discards the unselected capture.
4. Submit the ticket or upload its selected files normally.

- Temporary camera startup/reopen errors receive at most two short retries. Denied permission stops immediately.
- The app requests video without audio. Capture, cancellation, dialog closure and navigation stop active camera tracks. If permission finishes after the dialog closes, the returned stream is stopped too.
- Captures are JPEG images, scaled to at most 1920 pixels wide. They receive the same upload, classification, authorization and checking rules as selected files.
- **Use device camera** offers the browser's native capture input, preferring the rear camera on supported mobile devices. Browsers may open a file/photo picker instead. It also allows a saved photo when live capture is unavailable.
- Live camera access requires a supported browser, camera permission and HTTPS or a trusted localhost context. A phone opening a computer's plain HTTP LAN address may not expose live capture. See [browser camera requirements](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia).

## Drafts, privacy and checks

- Queued files are saved in this browser's IndexedDB under the signed-in account and draft/ticket. Closing a form or reloading preserves accepted selections; sign back into the same account and reopen the same form/reference. The browser must allow local storage and have space available.
- Pending files are private local browser data, not a server backup. Remove selections explicitly or reset the unfinished request when appropriate on shared computers. Signing out keeps that account's draft; it does not expose its queue in another account's form. Clearing browser storage discards queued files.
- File selection is accepted only after browser storage succeeds. A storage error displays feedback instead of silently claiming the queue was saved. Request reset and scenario replacement explicitly clear the old draft's selected files after confirmation.
- The original requester can upload to an open ticket; other staff require current detail access and an explicit comment grant. Restricted/confidential files additionally require sensitive clearance. Closed or withdrawn tickets require authorized reopening before more uploads.
- Server validation checks actual content, dimensions, UTF-8 and PDF structure. Office package checks validate the corresponding main part/content type and reject encrypted entries, macros, embedded programs, unsafe paths, duplicate entry names and excessive expansion. Packages are never extracted or rendered by the server. The PHP runtime requires ZIP, DOM and fileinfo extensions; the Docker image supplies them.
- Uploaded files enter private quarantine with a content hash and an audit event. **Refresh files** obtains the current result. Download rechecks current ticket/file access, a completed approved check and content integrity; filenames do not become public paths.
- Local file checking remains a labelled test adapter, **not antivirus**. Production requires the approved ClamAV provider and fails closed while it is unavailable. No live antivirus or external delivery has been verified.

## Verification

```powershell
./scripts/test-backend.ps1
./scripts/test-e2e.ps1
# Repeat only the document/camera browser cases using cached images:
./scripts/test-e2e.ps1 -SkipBuild -TestFile attachments.spec.ts
```

- Browser cases use an isolated database and a simulated Chrome camera. They cover photo capture/retake, stream shutdown, denied permission, native capture attributes, document selection, draft recovery, partial upload, lost attachment responses, retry after reload, exact downloaded document bytes, malformed Office rejection and mobile layout.
- These checks do not prove physical camera availability or permission behavior on every device. Verify **Use camera → Capture photo → Use photo → Upload selected files → Refresh files → Download** once on each target device/browser.
