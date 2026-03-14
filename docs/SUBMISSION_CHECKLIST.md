# Submission Checklist

Use this checklist before sending your assignment email.

## Required Deliverables

- [ ] GitHub repository link is public and accessible
- [ ] Backend APIs for auth + CRUD are working
- [ ] Frontend UI is connected to backend and working
- [ ] Swagger docs are accessible at `/api-docs`
- [ ] Postman collection is included
- [ ] Scalability note is included
- [ ] README has exact setup and run instructions
- [ ] Log files are attached or shared

## Final Verification Steps

```bash
docker compose up -d --build
```

Check:

- [ ] `http://localhost:3000` loads frontend
- [ ] `http://localhost:5000/health` returns success
- [ ] Register and login work
- [ ] Task CRUD works
- [ ] Admin endpoints are role-protected

Collect logs:

```bash
docker compose logs --no-color > submission-docker.log
docker compose logs backend --no-color > submission-backend.log
docker compose logs frontend --no-color > submission-frontend.log
```

Stop:

```bash
docker compose down
```

## Email Details

Send to:

- `joydip@primetrade.ai`
- `hello@primetrade.ai`
- `chetan@primetrade.ai`
- `sonika@primetrade.ai`

Subject:

`<your name> Frontend Developer Task`

Include in email body:

- GitHub link
- Brief implementation summary
- How to run in 2-3 commands
- Mention attached log files

