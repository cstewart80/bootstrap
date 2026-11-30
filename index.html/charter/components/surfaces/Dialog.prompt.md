Modal for confirmations and the pledge ceremony; fixed overlay with blur.
```jsx
<Dialog open={open} onClose={close} title="Pledge accepted" footer={<Button onClick={close}>Onward</Button>}>Welcome, Winger.</Dialog>
```