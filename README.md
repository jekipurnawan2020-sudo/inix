<div align="center">

# 💳 Aplikasi Pembayaran Sederhana

Starter kit aplikasi pembayaran dengan login, dashboard, API Node.js, MySQL, Docker, dan Helm.

![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.4-4479A1?logo=mysql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Helm](https://img.shields.io/badge/Kubernetes-Helm-0F1689?logo=helm&logoColor=white)

</div>

> **Catatan:** Ini kerangka awal untuk pembelajaran. Login dan dashboard tersedia; angka transaksi masih nol dan proses pembayaran belum dibuat.

## ✨ Fitur

| Fitur | Status |
| --- | :---: |
| Halaman login | ✅ |
| Dashboard ringkasan | ✅ |
| API Node.js / Express | ✅ |
| Database MySQL | ✅ |
| Docker Compose | ✅ |
| Deployment Helm ke Kubernetes | ✅ |
| Proses transaksi pembayaran | Belum tersedia |

## 🚀 Jalankan dengan Docker

Pastikan Docker Desktop atau Docker Engine aktif. Dari folder utama project:

```bash
docker compose up --build
```

Buka **[http://localhost:8080](http://localhost:8080)**.

| Aksi | Perintah |
| --- | --- |
| Hentikan aplikasi | `docker compose down` |
| Lihat log | `docker compose logs -f` |
| Jalankan kembali | `docker compose up -d` |

`docker compose down` menghentikan container, tetapi volume database tetap disimpan.

## 🔑 Akun demo

| Email | Password |
| --- | --- |
| `admin@example.com` | `admin123` |

Akun dibuat otomatis oleh backend saat pertama kali berjalan.

## 🗂️ Struktur project

```text
.
├── backend/                  # API Express dan koneksi MySQL
├── database/                 # SQL inisialisasi database
├── docs/                     # Panduan build dan push image
├── frontend/                 # Halaman login dan dashboard
├── helm/pembayaran/          # Helm chart
├── docker-compose.yml
└── README.md
```

## ☸️ Deploy ke Kubernetes dengan Helm

Langkah ini ditujukan untuk cluster Kubernetes yang diakses lewat **controlplane**; Minikube tidak diperlukan. Pastikan Docker aktif, `kubectl` terhubung ke cluster, dan Helm terpasang.

```bash
kubectl get nodes
helm version
```

### 1. Build dan push image

Ganti `DOCKERHUB_USERNAME` dengan username Docker Hub Anda. Jalankan dari folder utama project:

```bash
docker login
docker build -t yoyox910/pembayaran-backend:1.0 ./backend
docker build -t yoyox910/pembayaran-frontend:1.0 ./frontend
docker push yoyox910/pembayaran-backend:1.0
docker push yoyox910/pembayaran-frontend:1.0
```

Repository image perlu dapat diakses oleh node Kubernetes. Untuk panduan lengkap dan troubleshooting, buka [dokumentasi build dan push ke registry](docs/build-and-push-registry.md).

### 2. Install atau perbarui aplikasi

Perintah `helm upgrade --install` akan meng-install aplikasi jika belum ada, atau memperbarui release yang sudah terpasang:

```bash
helm upgrade --install pembayaran ./helm/pembayaran --namespace pembayaran --create-namespace --set backend.image=DOCKERHUB_USERNAME/pembayaran-backend:1.0 --set frontend.image=DOCKERHUB_USERNAME/pembayaran-frontend:1.0
```

Pantau status Pod:

```bash
kubectl get pods -n pembayaran -w
```

### 3. Buka aplikasi

Frontend memakai NodePort `30080`. Lihat alamat node dengan `kubectl get nodes -o wide`, lalu buka **`http://ALAMAT-IP-NODE:30080`**.

Jika NodePort tidak dapat diakses dari jaringan Anda:

```bash
kubectl port-forward service/frontend 8080:80 -n pembayaran
```

Lalu buka **[http://localhost:8080](http://localhost:8080)** dari mesin yang menjalankan perintah `port-forward`.

### Atur jumlah replica

Contoh: 3 replica backend dan 2 replica frontend:

```bash
helm upgrade --install pembayaran ./helm/pembayaran --namespace pembayaran --set backend.image=DOCKERHUB_USERNAME/pembayaran-backend:1.0 --set frontend.image=DOCKERHUB_USERNAME/pembayaran-frontend:1.0 --set backend.replicas=3 --set frontend.replicas=2
```

Biarkan MySQL satu replica; chart ini belum mengatur replikasi database.

### Hapus aplikasi

```bash
helm uninstall pembayaran --namespace pembayaran
```

> **Perhatian:** uninstall dapat menghapus PVC MySQL beserta datanya, tergantung storage provider. Backup data terlebih dahulu. Untuk memperbarui aplikasi tanpa menghapus database, gunakan `helm upgrade --install`.

## ⚙️ Konfigurasi

- Image, replica, dan pengaturan database: [helm/pembayaran/values.yaml](helm/pembayaran/values.yaml)
- Docker Compose menyimpan data MySQL di volume `mysql_data`.
- Helm menggunakan PersistentVolumeClaim untuk data MySQL.

> Kredensial dan secret bawaan hanya untuk percobaan. Ganti sebelum penggunaan selain lokal dan jangan simpan secret produksi di repository.

admin@example.com 