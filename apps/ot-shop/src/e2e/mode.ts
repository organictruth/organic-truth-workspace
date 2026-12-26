import { LaunchArguments } from 'react-native-launch-arguments';

type E2ELaunchArguments = {
  otE2E?: boolean | string;
  otShowPrompts?: boolean | string;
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

export function shouldSuppressE2EPrompts(
  args: E2ELaunchArguments = readLaunchArguments(),
  e2eBuild = isE2EBuild(),
): boolean {
  if (truthy(args.otShowPrompts)) {
    return false;
  }
  return e2eBuild || truthy(args.otE2E);
}
