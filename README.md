# Öğrenci Otomasyon Sistemi

Bu proje, Pusula staj programı kapsamında geliştirilmiş, modern teknolojilerle inşa edilmiş bir Fullstack Öğrenci Otomasyon Sistemi'dir. Sistem, rol bazlı yetkilendirme ile kullanıcı yönetimi, öğrenci, öğretmen ve dersler için tam CRUD işlevselliği, notlandırma ve devamsızlık takibi gibi temel otomasyon özelliklerini içermektedir.

## Projenin Öne Çıkan Özellikleri

- **Modern Teknoloji Yığını:** .NET 9 ve React (TypeScript ile) kullanılarak geliştirilmiştir.
- **Güvenli Kimlik Doğrulama:** JWT (JSON Web Tokens) tabanlı, rol bazlı (Admin, Teacher, Student) güvenli bir API altyapısı.
- **Kapsayıcılı (Containerized) Veritabanı:** PostgreSQL veritabanı, Docker ile kolayca çalıştırılabilir, bu da kurulum sürecini basitleştirir.
- **İnteraktif Arayüz:** Chakra UI ile geliştirilmiş, kullanıcı dostu ve modern bir frontend.
- **Temiz Kod Mimarisi:** Backend'de servis katmanı, frontend'de ise component ve servis ayrımı gibi temiz kod prensiplerine sadık kalınmıştır.

## Kullanılan Teknolojiler

- **Backend:** .NET 9, ASP.NET Core Web API, Entity Framework Core 8
- **Frontend:** React 18, TypeScript, Vite, React Router, Axios
- **UI Kütüphanesi:** Chakra UI
- **Veritabanı:** PostgreSQL
- **DevOps & Araçlar:** Docker, Git & GitHub, Swagger

---

## Projeyi Çalıştırma (Hızlı Başlangıç)

Projeyi yerel makinenizde çalıştırmak için 3 adet terminal penceresine ihtiyacınız olacak.

### Gereksinimler
- [.NET 9 SDK](https://dotnet.microsoft.com/en-us/download/dotnet/9.0)
- [Node.js (LTS versiyonu)](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Çalışır durumda olmalı)

### Terminal 1: Veritabanını Başlatma

1.  Proje ana dizininde bir terminal açın.
2.  Aşağıdaki komutu çalıştırarak PostgreSQL konteynerini başlatın:
    ```bash
    docker run --name pusula-postgres -e POSTGRES_PASSWORD=pusula_case_2024 -p 5432:5432 -d postgres
    ```
    *Bu komut, `pusula_case_2024` şifresiyle bir PostgreSQL sunucusu başlatır.*

### Terminal 2: Backend API'yi Çalıştırma

1.  Yeni bir terminal açın ve `backend` klasörüne gidin: `cd backend`
2.  **İlk çalıştırma için:** Veritabanı şemasını (tabloları) oluşturun.
    ```bash
    dotnet ef database update --project StudentAutomationSystem.Api
    ```
3.  API sunucusunu başlatın:
    ```bash
    cd StudentAutomationSystem.Api
    dotnet run
    ```
    *API, `http://localhost:5121` adresinde çalışmaya başlayacaktır.*

### Terminal 3: Frontend Uygulamasını Çalıştırma

1.  Yeni bir terminal açın ve `frontend` klasörüne gidin: `cd frontend`
2.  Gerekli paketleri yükleyin: `npm install`
3.  Geliştirme sunucusunu başlatın: `npm run dev`
    *Uygulama, terminalde belirtilen adreste (genellikle `http://localhost:5173`) açılacaktır.*

---

## Sistemin Kullanımı ve Test Adımları

Proje boş bir veritabanı ile başladığı için, sistemi test etmek amacıyla aşağıdaki adımları izleyerek ilk kullanıcıları oluşturmanız gerekmektedir.

### 1. Admin Kullanıcısını Oluşturma
1.  API çalışırken `http://localhost:5121/swagger` adresini tarayıcıda açın.
2.  `Auth` bölümündeki `POST /api/auth/register` endpoint'ini kullanarak aşağıdaki bilgilerle yeni bir kullanıcı kaydedin:
    - **username:** `admin`
    - **password:** `password123`
3.  Bir veritabanı yönetim aracı (örn: pgAdmin, DBeaver) ile Docker'daki PostgreSQL'e bağlanın.
4.  `StudentAutomationDb` veritabanındaki `Users` tablosunu açın ve az önce oluşturduğunuz `admin` kullanıcısının `Role` sütununu `"Student"` yerine `"Admin"` olarak güncelleyin.

### 2. Test Kullanıcıları ile Sistemi Deneyimleme

Artık `admin` kullanıcısı ile frontend (`http://localhost:5173`) üzerinden giriş yapabilirsiniz.

Sistemi tam olarak test etmek için, Admin paneli üzerinden aşağıdaki test kullanıcılarını oluşturabilirsiniz:

| Rol     | Kullanıcı Adı | Şifre       | Oluşturulacağı Yer         |
|:--------|:--------------|:------------|:---------------------------|
| **Admin**   | `admin`       | `password123` | (Yukarıda anlatıldı)       |
| **Teacher** | `teacher`     | `password123` | Admin panelindeki Öğretmenler sayfasından |
| **Student** | `student`     | `password123` | Admin panelindeki Öğrenciler sayfasından  |

Bu kullanıcılarla giriş yaparak rollere özel arayüzleri ve yetkileri test edebilirsiniz.

---

## Yapılan Bonus Görevler

- **Docker Desteği:** Projenin veritabanı, tek bir Docker komutu ile platformdan bağımsız olarak ayağa kaldırılabilir.
- **Swagger / API Dokümantasyonu:** Tüm backend endpoint'leri, Swagger arayüzü ile interaktif olarak test edilebilir ve belgelenmiştir.
- **Frontend İyileştirmeleri:** Proje arayüzü, modern ve kullanıcı dostu bir deneyim sunmak için Chakra UI component kütüphanesi ile geliştirilmiştir.