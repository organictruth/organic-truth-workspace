import { LaunchArguments } from 'react-native-launch-arguments';

type E2ELaunchArguments = {
  otE2E?: boolean | string;
  otShowPrompts?: boolean | string;
  otShowWelcome?: boolean | string;
  otShowPushPrompt?: boolean | string;
};

function truthy(value: boolean | string | undefined): boolean {
  return value === true || value === 'true' || value === '1';
}

function readLaunchArguments(): E2ELaunchArguments {
  try {
    return LaunchArguments.value<E2ELaunchArguments>() ?? {};
  } catch {
    return {};
  }
}

export function isE2EBuild(): boolean {
  return process.env.EXPO_PUBLIC_OT_E2E === '1';
}

function isE2ELaunch(args: E2ELaunchArguments, e2eBuild: boolean): boolean {
  return e2eBuild || truthy(args.otE2E);
}

export function shouldSuppressWelcome(
  args: E2ELaunchArguments = readLaunchArguments(),
  e2eBuild = isE2EBuild(),
): boolean {
  if (truthy(args.otShowWelcome) || truthy(args.otShowPrompts)) {
    return false;
  }
  return isE2ELaunch(args, e2eBuild);
}

export function shouldSuppressPushPrompt(
  args: E2ELaunchArguments = readLaunchArguments(),
  e2eBuild = isE2EBuild(),
): boolean {
  if (truthy(args.otShowPushPrompt) || truthy(args.otShowPrompts)) {
    return false;
  }
  return isE2ELaunch(args, e2eBuild);
}

export function shouldSuppressE2EPrompts(
  args: E2ELaunchArguments = readLaunchArguments(),
  e2eBuild = isE2EBuild(),
): boolean {
  return (
    shouldSuppressWelcome(args, e2eBuild) && shouldSuppressPushPrompt(args, e2eBuild)
  );
}
