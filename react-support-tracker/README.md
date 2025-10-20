# Support Tracker

1. Configure backend URL in `vite.config.js`:
```javascript
server: {
  proxy: {
    '/api': {
      target: 'http://your-backend-url/',
      changeOrigin: true,
    }
  }
}
```


