# Honar Rangi Network Monitor (`monitor.shoottshoot.com`)

داشبورد عمومی پایش زنده شبکه **هنر رنگی (`HR2`)** میزبانی‌شده روی **GitHub Pages** با معماری Zero-Trust (بدون باز کردن هیچ پورتی روی WAN روتر).

## اجزا
- **داشبورد عمومی (GitHub Pages):** `https://monitor.shoottshoot.com`
  - شمارنده‌های تعاملی برای اینترنت/بالادست، روتر اصلی، سوئیچ‌ها، ۱۵ دوربین IP، دستگاه ضبط Dahua NVR، سرورها/سیستم‌های سیمی، کاربران وای‌فای و سرویس‌های شبکه
  - کلیک روی هر کارت، لیست کامل و جزئیات آن گروه را همراه با جستجو و فیلتر باز می‌کند.
- **API پایش زنده و اعلان بیرونی (Cloudflare Worker + KV + Cron):** `https://monitor-api.shoottshoot.com`
  - دریافت Heartbeat امن از روتر MikroTik (هر ۲ دقیقه با `POST /ingest` و توکن Bearer ذخیره‌شده در Secrets)
  - بررسی بیرونی هر ۵ دقیقه با Cron Trigger و ارسال ایمیل هشدار قطعی / بازیابی
- **بررسی پشتیبان بیرونی (GitHub Actions):** `.github/workflows/outage-check.yml`
  - بررسی هر ۱۵ دقیقه و پشتیبانی اختیاری از SMTP Secrets (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `ALERT_TO`)

## امنیت و حریم خصوصی
- هیچ رمز عبور، توکن، کلید API، سریال روتر یا آی‌پی عمومی WAN در این مخزن یا صفحه عمومی قرار ندارد.
- نام کاربران شخصی وای‌فای و بخش میانی آدرس‌های MAC در نمای عمومی ماسک شده‌اند.
