# Öğrenci Otomasyon Sistemi

Bu proje, Pusula staj programı kapsamında geliştirilmiş bir Fullstack Öğrenci Otomasyon Sistemi'dir. Sistem; kullanıcı yönetimi, öğrenci, öğretmen ve ders CRUD işlemleri, not ve devamsızlık takibi gibi temel otomasyon özelliklerini içermektedir.

## Kullanılan Teknolojiler

**Backend:**
- .NET 9
- ASP.NET Core Web API
- Entity Framework Core 8
- PostgreSQL
- JWT (JSON Web Tokens) ile Authentication & Authorization
- BCrypt.Net-Next for Password Hashing

**Frontend:**
- React 18
- TypeScript
- Vite (Hızlı geliştirme sunucusu)
- Axios (HTTP istemcisi)

**Veritabanı:**
- PostgreSQL

**DevOps & Araçlar:**
- Docker & Docker Compose (PostgreSQL servisi için)
- Git & GitHub (Versiyon kontrolü)
- Swagger (API dokümantasyonu ve testi)

---

## Kurulum ve Çalıştırma

Bu projeyi yerel makinenizde çalıştırmak için aşağıdaki adımları izleyin.

### Gereksinimler
- [.NET 9 SDK](https://dotnet.microsoft.com/en-us/download/dotnet/9.0)
- [Node.js (LTS versiyonu)](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)

### 1. Veritabanını Başlatma

Proje, veritabanı olarak PostgreSQL kullanmaktadır ve Docker ile kolayca ayağa kaldırılabilir.

1.  Proje ana dizininde bir terminal açın.
2.  Aşağıdaki komutu çalıştırarak PostgreSQL konteynerini başlatın:
    ```bash
    docker run --name pusula-postgres -e POSTGRES_PASSWORD=pusula_case_2024 -p 5432:5432 -d postgres
    ```
    Bu komut, `pusula_case_2024` şifresiyle bir PostgreSQL sunucusu başlatacaktır. API bu şifreyi kullanacak şekilde yapılandırılmıştır.

### 2. Backend'i Çalıştırma

1.  Yeni bir terminal açın ve `backend` klasörüne gidin:
    ```bash
    cd backend
    ```
2.  Veritabanı tablolarını oluşturmak için Entity Framework Core migration'larını çalıştırın:
    ```bash
    dotnet ef database update --project StudentAutomationSystem.Api
    ```
3.  API'yi başlatın:
    ```bash
    cd StudentAutomationSystem.Api
    dotnet run
    ```
    API varsayılan olarak `http://localhost:5121` adresinde çalışmaya başlayacaktır. API endpoint'lerini test etmek için `http://localhost:5121/swagger` adresini ziyaret edebilirsiniz.

### 3. Frontend'i Çalıştırma

1.  Yeni bir terminal açın ve `frontend` klasörüne gidin (Bu klasörü birazdan oluşturacağız):
    ```bash
    cd frontend
    ```
2.  Gerekli npm paketlerini yükleyin:
    ```bash
    npm install
    ```
3.  Geliştirme sunucusunu başlatın:
    ```bash
    npm run dev
    ```
    Uygulama, terminalde belirtilen adreste (genellikle `http://localhost:5173`) çalışmaya başlayacaktır.

---

## Test Kullanıcıları

Sistemi test etmek için aşağıdaki önceden oluşturulmuş (veya sizin oluşturmanız gereken) test kullanıcılarını kullanabilirsiniz.

| Rol     | Kullanıcı Adı | Şifre       |
|---------|---------------|-------------|
| Admin   | `admin`       | `password123` |
| Teacher | `teacher1`    | `password123` |
| Student | `student1`    | `password123` |

*Not: Bu kullanıcıları sisteme ilk çalıştırmada Swagger arayüzündeki `/api/auth/register` endpoint'i üzerinden manuel olarak ekleyebilirsiniz. Admin kullanıcısını ekledikten sonra, rolünü veritabanından manuel olarak "Admin" olarak güncellemeniz gerekebilir.*

---

## Yapılan Bonus Görevler

- **Docker Desteği:** Projenin veritabanı altyapısı, Docker Compose kullanılarak tek komutla ayağa kaldırılacak şekilde tasarlanmıştır. Bu, kurulum sürecini basitleştirir ve ortam bağımlılıklarını ortadan kaldırır.
- **Swagger / API Dokümantasyonu:** Tüm API endpoint'leri Swagger arayüzü ile belgelenmiş ve test edilebilir durumdadır.