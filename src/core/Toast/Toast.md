`<Toast>` is a visual element that appears after an action to notify the user that the action was successful.

Toast should be anchored at the top right corner of the page and stay visible for at least 10 seconds if it is not manually dismissed by the user.

The easiest way to show toasts is the `ToastProvider`, which handles positioning, stacking, animation, timing, focus and screen reader announcements. See [Showing toasts with ToastProvider](./#/Components/Toast?id=showing-toasts-with-toastprovider). The `Toast` component on its own provides only the visual element.

If you need to show a dynamically appearing alert which is more persistent, use the [InlineAlert](./#/Components/InlineAlert) component instead.

Examples:

- [Basic use](./#/Components/Toast?id=basic-use)
- [Toast with heading](./#/Components/Toast?id=toast-with-heading)
- [Toast with close button](./#/Components/Toast?id=toast-with-close-button)
- [Showing toasts with ToastProvider](./#/Components/Toast?id=showing-toasts-with-toastprovider)
- [Toast options using ToastProvider](./#/Components/Toast?id=toast-options-using-toastprovider)

<div style="margin-bottom: 40px">
  [Props & methods](./#/Components/Toast?id=props--methods)
</div>

### Basic use

<div style="border: 1px solid #c8cdd0; padding: 20px 20px 4px 20px; background: #eaf2fa; margin-bottom: 30px;">
#### Important!

To ensure accessibility, always wrap a dynamically appearing Toast in an aria-live region as shown in the examples below. The element which has an aria-live attribute must be present in the HTML document before the Toast component is rendered for assistive technology to notice the dynamically appearing content.

</div>

```js
import { Toast, Block } from 'suomifi-ui-components';

<Block aria-live="polite" style={{ width: '100%' }}>
  <Toast>Information saved successfully</Toast>
</Block>;
```

### Toast with heading

Toast can also contain a `headingText` if needed. You can control the semantics of the heading with the `headingVariant` prop (visual style is fixed).

Even with a heading the content should be kept concise.

```js
import { Toast, Block } from 'suomifi-ui-components';
<Block aria-live="polite" style={{ width: '100%' }}>
  <Toast headingVariant="h2" headingText="Success">
    Your information was sent successfully.
  </Toast>
</Block>;
```

### Toast with close button

In some cases you might want to give the user the option to close the toast manually. This can be achieved by giving the toast the `showCloseButton` and `closeText` attributes.

```js
import { Toast, Button, Block } from 'suomifi-ui-components';
import { useState } from 'react';

const [showToast, setShowToast] = useState(false);

<>
  <Block aria-live="polite" style={{ width: '100%' }}>
    {showToast && (
      <Toast
        showCloseButton
        closeText="Close"
        onCloseButtonClick={() => setShowToast(false)}
      >
        Your information was sent successfully.
      </Toast>
    )}
  </Block>
  <Button onClick={() => setShowToast(true)}>Show toast</Button>
</>;
```

### Showing toasts with ToastProvider

`ToastProvider` is a complete toast solution. Mount it once at the root of your app, and show toasts from any component below it with the `useToasts` hook:

- Toasts appear below the page header and align with the right edge of the main content area. Support multiple concurrent toasts.
- Toasts close automatically after 10 seconds. The timer pauses while the toast is hovered or has focus.
- Accessibility is validated and better than in most available implementations.
- If a toast is closed while it has focus, focus returns to the element that was focused when the toast was shown.

In a real app, place the provider at the root, for example in your root layout or `_app`. In the example below it wraps only the example itself.

```js
import {
  ToastProvider,
  useToasts,
  Button,
  Block
} from 'suomifi-ui-components';

const SaveButtons = () => {
  const { showToast, dismissToast } = useToasts();
  const [lastId, setLastId] = React.useState(null);

  return (
    <Block style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
      <Button
        onClick={() =>
          setLastId(showToast('Information saved successfully'))
        }
      >
        Show toast
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          setLastId(
            showToast('This toast stays until you close it.', {
              duration: null
            })
          )
        }
      >
        Show toast without timeout
      </Button>
      <Button
        variant="secondaryNoBorder"
        disabled={lastId === null}
        onClick={() => dismissToast(lastId)}
      >
        Dismiss latest toast
      </Button>
    </Block>
  );
};

<ToastProvider closeText="Close">
  <SaveButtons />
</ToastProvider>;
```

### Toast options using ToastProvider

Along with the content, `showToast` supports basic toast properties as option. Namely `headingText` and `headingVariant`, `className`,`closeText` that overrides the provider's, and `onCloseButtonClick` callback.

Choose `headingVariant` to fit your page's heading structure. Toasts render at the end of the page, and the default level is `h2`.

Always include a unit, e.g. write `0px`, not `0`.

```js
import {
  ToastProvider,
  useToasts,
  Button,
  Block,
  Paragraph
} from 'suomifi-ui-components';

const ToastWithOptions = () => {
  const { showToast } = useToasts();
  const [closedCount, setClosedCount] = React.useState(0);

  return (
    <Block
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
      }}
    >
      <Button
        onClick={() =>
          showToast('Your application has been sent.', {
            headingText: 'Application sent',
            headingVariant: 'h3',
            closeText: 'Close notification',
            onCloseButtonClick: () =>
              setClosedCount((count) => count + 1)
          })
        }
      >
        Show toast with heading
      </Button>
      <Paragraph>Closed with the button: {closedCount}</Paragraph>
    </Block>
  );
};

<ToastProvider closeText="Close">
  <ToastWithOptions />
</ToastProvider>;
```

#### Positioning

By default, toasts are placed below the `header` element while it's in view, and aligned with the right edge of the `main` element. Use `headerSelector` and `mainSelector` to point to other elements. The position is kept up to date when the page is scrolled or resized.

If your content area is centered with a max width, pass that width as `contentMaxWidth` instead of relying on `mainSelector`. The horizontal position is then calculated in CSS, which is lighter and needs no resize tracking. For a width that changes by screen size, pass a CSS custom property you set in your own media queries.

```jsx static
<ToastProvider
  closeText="Sulje"
  headerSelector="#site-header"
  contentMaxWidth="var(--content-max-width)"
>
  {children}
</ToastProvider>
```

#### Fine-tuning the position

If the toasts don't line up exactly with your layout, for example because of padding in your header or content area, nudge them with two CSS custom properties in your own stylesheet:

- `--fi-toast-nudge-y` moves the toasts down
- `--fi-toast-nudge-x` moves the toasts left

```css static
.fi-toast-provider {
  --fi-toast-nudge-y: 8px;
  --fi-toast-nudge-x: 4px;
}

@media (max-width: 575px) {
  .fi-toast-provider {
    --fi-toast-nudge-x: 0px;
  }
}
```

#### Using with Next.js App Router

`ToastProvider` is a client component, so it can be placed directly in a server component such as `app/layout.tsx`. Components that call `useToasts` must be client components (`'use client'`).

#### ToastProvider props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `closeText` | `string` | (required) | Accessible name for each toast's close button |
| `headerSelector` | `string` | `'header'` | Element the toasts are placed below while it's in view |
| `mainSelector` | `string` | `'main'` | Content area the toasts align with. Ignored when `contentMaxWidth` is set |
| `contentMaxWidth` | `string` | – | Max width of a centered content area, as a CSS length. Aligns toasts using CSS only |
| `zIndex` | `number` | `zindexes.toast` | z-index of the toast container |

#### showToast options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `duration` | `number \| null` | `10000` | Time in ms before the toast closes automatically. `null` disables auto-close |
| `returnFocusRef` | `RefObject<HTMLElement>` | Focused element | Receives focus if the toast is closed while focused |
| `headingText` | `string` | – | Heading for the toast. Announced before the content |
| `headingVariant` | `'h2'` – `'h6'` | `'h2'` | Heading level |
| `className` | `string` | – | Additional CSS class for the toast |
| `closeText` | `string` | Provider's `closeText` | Accessible name for this toast's close button |
| `onCloseButtonClick` | `() => void` | – | Called when the close button is clicked, before the toast closes |

#### useToasts

| Function | Description |
| --- | --- |
| `showToast(content, options?)` | Shows a toast and returns its id. `content` can be any React content. Options: `duration` in ms (default `10000`, `null` disables auto-close) and `returnFocusRef` |
| `dismissToast(id)` | Closes a toast early |

Use `duration: null` for toasts that contain actions or longer content, so users have time to read and act on them.

#### Building your own

If your service already has a toast system, the building blocks `ToastProvider` uses are also exported: `useToast` handles a single toast's lifecycle (timer, pausing, focus return and animation classes), and `useAnnouncer` provides queued screen reader announcements.

### Props & methods

Toast component supports [margin props](./#/Spacing/Margin%20props) for spacing.
