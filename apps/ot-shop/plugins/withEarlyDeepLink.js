const { withMainActivity } = require('expo/config-plugins');

const MARKER = 'otKeepLaunchIntent';
const APP_PACKAGE = 'com.organictruth';
const CAPTURE = 'expo.modules.otpendinglink.OtPendingLinkModule.capture(intent)';

function addLaunchIntentKeeper(contents) {
  if (contents.includes(MARKER)) {
    return contents;
  }

  const onCreate = 'override fun onCreate(savedInstanceState: Bundle?) {';
  if (!contents.includes(onCreate)) {
    throw new Error('MainActivity is missing onCreate');
  }

  const withCapture = contents.replace(
    onCreate,
    `${onCreate}\n    // ${MARKER}: keep a shopper VIEW URI, and clear it on a plain launcher start.\n    ${CAPTURE}`,
  );

  const method = `
  // ${MARKER}: Android does not replace the activity intent in onNewIntent unless setIntent is called.
  override fun onNewIntent(intent: android.content.Intent) {
    setIntent(intent)
    ${CAPTURE}
    super.onNewIntent(intent)
  }
`;

  const anchor = 'override fun getMainComponentName';
  const index = withCapture.indexOf(anchor);
  if (index === -1) {
    throw new Error('MainActivity is missing getMainComponentName');
  }
  return `${withCapture.slice(0, index)}${method}\n  ${withCapture.slice(index)}`;
}

function withEarlyDeepLink(config) {
  return withMainActivity(config, (mod) => {
    if (mod.modResults.language !== 'kt') {
      throw new Error('Expected a Kotlin MainActivity');
    }
    mod.modResults.contents = addLaunchIntentKeeper(mod.modResults.contents);
    return mod;
  });
}

module.exports = withEarlyDeepLink;
module.exports.addLaunchIntentKeeper = addLaunchIntentKeeper;
module.exports.APP_PACKAGE = APP_PACKAGE;
