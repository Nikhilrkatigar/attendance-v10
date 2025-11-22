attendance-mern
------------------

Backend:
- To enable SMS, fill TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and TWILIO_PHONE_NUMBER in backend/.env (phone numbers must include country code, e.g. +91...).
- Change urs JWT_SECRET to know yours run { node -e "console.log(require('crypto').randomBytes(64).toString('hex'))" }
- Run backend: cd backend && npm install && npm run seed && npm start

Frontend:
- Default API base is http://120.00.00.00:5000/api (change via VITE_API_URL in .env if needed)
- Run frontend: cd frontend && npm install && npm run dev
- Open on network: http://120.00.00.00:5173

Notes:
- Restart backend after editing .env
- SKIP_GEO_CHECK=true can be used for development to bypass location checks
