# ===================================================
# Pomodoro — Focus Flow
# Dockerfile for static site serving (nginx non-root)
# ===================================================

FROM nginx:1.27.4-alpine3.21 AS production

# Security: create non-root user
RUN addgroup -g 1001 -S appgroup && \
    adduser -u 1001 -S appuser -G appgroup && \
    # Clean default configs
    rm -f /etc/nginx/conf.d/default.conf && \
    rm -f /etc/nginx/nginx.conf && \
    # Create required dirs owned by appuser
    mkdir -p /var/cache/nginx/client_temp /var/run /var/log/nginx && \
    chown -R appuser:appgroup /var/cache/nginx /var/run /var/log/nginx /usr/share/nginx/html /etc/nginx

# Full nginx config (runs entirely as non-root)
COPY --chown=appuser:appgroup nginx.conf /etc/nginx/nginx.conf

# Copy only static assets
COPY --chown=appuser:appgroup index.html /usr/share/nginx/html/
COPY --chown=appuser:appgroup style.css /usr/share/nginx/html/
COPY --chown=appuser:appgroup app.js /usr/share/nginx/html/

# Switch to non-root user
USER appuser

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://localhost:8080/ || exit 1

EXPOSE 8080
