import { router, type Href } from 'expo-router';

// From a stacked screen (product, about), return to the existing tabs instead of
// pushing a second copy of the whole tab navigator on top of the stack.
export function goToTab(href: Href) {
  if (router.canDismiss()) router.dismissTo(href);
  else router.navigate(href);
}
