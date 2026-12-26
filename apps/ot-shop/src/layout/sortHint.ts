const END_SLACK = 8;

export function shouldShowSortHint(input: {
  contentWidth: number;
  viewportWidth: number;
  offsetX: number;
}): boolean {
  if (input.viewportWidth <= 0 || input.contentWidth <= input.viewportWidth + 1) {
    return false;
  }
  return input.offsetX + input.viewportWidth < input.contentWidth - END_SLACK;
}
