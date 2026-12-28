`<ToastProvider>` is a complete toast solution for showing [Toast](./#/Components/Toast) notifications. Mount it once at the root of your app, and show toasts from any component below it with the `useToasts` hook:

- Toasts appear below the page header and align with the right edge of the main content area. Supports multiple concurrent toasts.
- Toasts close automatically after 10 seconds. The timer pauses while the toast is hovered or has focus.
- Accessibility is validated and better than in most available implementations.
- If a toast is closed while it has focus, focus returns to the element that was focused when the toast was shown.

Examples:

- [Showing toasts](./#/Components/Toast?id=showing-toasts)
- [Toast options](./#/Components/Toast?id=toast-options)
- [Positioning](./#/Components/Toast?id=positioning)
- [Fine-tuning the position](./#/Components/Toast?id=fine-tuning-the-position)
- [Using with Next.js App Router](./#/Components/Toast?id=using-with-nextjs-app-router)
- [showToast options](./#/Components/Toast?id=showtoast-options)
- [useToasts](./#/Components/Toast?id=usetoasts)
- [Building your own](./#/Components/Toast?id=building-your-own)

<div style="margin-bottom: 40px">
  [Props & methods (ToastProvider)](./#/Components/Toast?id=toastprovider-props)
</div>

### Showing toasts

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

### Toast options

Along with the content, `showToast` supports basic toast properties as option. Namely `headingText` and `headingVariant`, `className`,`closeText` that overrides the provider's, and `onCloseButtonClick` callback.

Choose `headingVariant` to fit your page's heading structure. Toasts render at the end of the page, and the default level is `h2`.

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

### Positioning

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

```css static
.fi-toast-provider {
  --content-max-width: 100vw;
}

@media (min-width: 1200px) {
  .fi-toast-provider {
    --content-max-width: 1110px;
  }
}
```

### Fine-tuning the position

If the toasts don't line up exactly with your layout, for example because of padding in your header or content area, nudge them with two CSS custom properties in your own stylesheet:

- `--fi-toast-nudge-y` moves the toasts down
- `--fi-toast-nudge-x` moves the toasts left
- Negative values reverse the direction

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

Always include a unit: write `0px`, not `0`. A unitless value makes the position invalid, and the toasts end up outside the viewport.

### Using with Next.js App Router

`ToastProvider` is a client component, so it can be placed directly in a server component such as `app/layout.tsx`. Components that call `useToasts` must be client components (`'use client'`).

### showToast options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `duration` | `number \| null` | `10000` | Time in ms before the toast closes automatically. `null` disables auto-close |
| `returnFocusRef` | `RefObject<HTMLElement>` | Focused element | Receives focus if the toast is closed while focused |
| `headingText` | `string` | – | Heading for the toast. Announced before the content |
| `headingVariant` | `'h2'` – `'h6'` | `'h2'` | Heading level |
| `className` | `string` | – | Additional CSS class for the toast |
| `closeText` | `string` | Provider's `closeText` | Accessible name for this toast's close button |
| `onCloseButtonClick` | `() => void` | – | Called when the close button is clicked, before the toast closes |

### useToasts

| Function | Description |
| --- | --- |
| `showToast(content, options?)` | Shows a toast and returns its id. `content` can be any React content. See [showToast options](./#/Components/Toast?id=showtoast-options) |
| `dismissToast(id)` | Closes a toast early |

Use `duration: null` for toasts that contain actions or longer content, so users have time to read and act on them.

### Building your own

If your service already has a toast system, the building blocks `ToastProvider` uses are also exported: `useToast` handles a single toast's lifecycle (timer, pausing, focus return and animation classes), and `useAnnouncer` provides queued screen reader announcements.

### ToastProvider props
