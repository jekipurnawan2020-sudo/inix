# Build dan Push Image ke Docker Hub

Dokumen ini menjelaskan cara menyiapkan image backend dan frontend agar bisa diambil oleh Kubernetes di controlplane. Contohnya menggunakan Docker Hub dan menjalankan perintah dari folder utama project.

## Prasyarat

- Docker terpasang dan sedang berjalan.
- Akun Docker Hub.
- Cluster Kubernetes dapat mengakses Docker Hub.
- Repository Docker Hub dibuat **Public** untuk mengikuti panduan sederhana ini.

Ganti `DOCKERHUB_USERNAME` pada semua perintah dengan username Docker Hub Anda. Jangan mengetik tanda `<` atau `>`.

#pasatikan terhubung dengan cluster

```bash
kubectl config current-context
kubectl get nodes
helm version
```


## 1. Login ke Docker Hub

```bash
docker login --username DOCKERHUB_USERNAME
```

Masukkan password atau access token saat diminta. Jangan menyimpan credential tersebut di file project.

## 2. Build image

Jalankan dari folder utama project, yaitu folder yang berisi `backend` dan `frontend`:

```bash
docker build -t DOCKERHUB_USERNAME/pembayaran-backend:1.0 ./backend
docker build -t DOCKERHUB_USERNAME/pembayaran-frontend:1.0 ./frontend
```

Bagian `-t` memberi nama repository dan tag pada image. Bagian terakhir (`./backend` atau `./frontend`) adalah folder sumber build.

Pastikan kedua image sudah tersedia:

```bash
docker image ls
```

Cari `DOCKERHUB_USERNAME/pembayaran-backend` dan `DOCKERHUB_USERNAME/pembayaran-frontend` dengan tag `1.0`.

## 3. Push image ke registry

```bash
docker push DOCKERHUB_USERNAME/pembayaran-backend:1.0
docker push DOCKERHUB_USERNAME/pembayaran-frontend:1.0
```

Tunggu sampai kedua perintah selesai. Image sekarang tersedia di Docker Hub. Pastikan repository-nya Public agar node Kubernetes dapat menarik image tanpa konfigurasi kredensial tambahan.

## 4. Gunakan image di Helm

Dari folder utama project, jalankan:

```bash
helm upgrade --install pembayaran ./helm/pembayaran --namespace pembayaran --create-namespace --set backend.image=DOCKERHUB_USERNAME/pembayaran-backend:1.0 --set frontend.image=DOCKERHUB_USERNAME/pembayaran-frontend:1.0
```

Periksa status Pod:

```bash
kubectl get pods -n pembayaran
```

Jika Pod sudah berjalan, frontend tersedia melalui NodePort `30080`. Lihat alamat node dengan `kubectl get nodes -o wide`, kemudian buka `http://ALAMAT-IP-NODE:30080`.

## Memperbarui aplikasi

Gunakan tag baru untuk versi berikutnya agar Kubernetes mengambil image terbaru:

```bash
docker build -t DOCKERHUB_USERNAME/pembayaran-backend:1.1 ./backend
docker build -t DOCKERHUB_USERNAME/pembayaran-frontend:1.1 ./frontend
docker push DOCKERHUB_USERNAME/pembayaran-backend:1.1
docker push DOCKERHUB_USERNAME/pembayaran-frontend:1.1
helm upgrade --install pembayaran ./helm/pembayaran --namespace pembayaran --set backend.image=DOCKERHUB_USERNAME/pembayaran-backend:1.1 --set frontend.image=DOCKERHUB_USERNAME/pembayaran-frontend:1.1
atau 
helm upgrade --install pembayaran ./helm/pembayaran -n pembayaran --create-namespace --set backend.image=yoyox910/pembayaran-backend:1.1 --set frontend.image=yoyox910/pembayaran-frontend:1.1
```


## Mengatur jumlah replica

Chart menyediakan `backend.replicas` dan `frontend.replicas`. Contoh menjalankan 3 Pod backend dan 2 Pod frontend:

```bash
helm upgrade --install pembayaran ./helm/pembayaran --namespace pembayaran --set backend.image=DOCKERHUB_USERNAME/pembayaran-backend:1.0 --set frontend.image=DOCKERHUB_USERNAME/pembayaran-frontend:1.0 --set backend.replicas=3 --set frontend.replicas=2
```



Pastikan jumlahnya berubah:

```bash
kubectl get deployments -n pembayaran
kubectl get pods -l app=backend -n pembayaran
kubectl get pods -l app=frontend -n pembayaran
```

Backend dan frontend dapat ditambah replica untuk percobaan. Biarkan MySQL satu replica; chart ini belum mengatur replikasi atau high availability database.

## Menghapus dan deploy ulang

Untuk memperbarui atau menerapkan ulang konfigurasi tanpa menghapus release, gunakan `helm upgrade --install` seperti perintah di atas. Ini cara yang disarankan jika ingin mempertahankan database.


##buka aplikasi Buka aplikasi di http://ALAMAT-IP-NODE:30080. Jika NodePort tidak dapat diakses dari jaringan Anda, gunakan:

kubectl port-forward service/frontend 8080:80 -n pembayaran
Lalu buka http://localhost:8080 dari mesin yang menjalankan perintah itu.


Akun demo: admin@example.com / admin123. Chart sudah lolos helm lint

Untuk menghapus aplikasi:

```bash
helm uninstall pembayaran --namespace pembayaran
```

Untuk memasangnya kembali, jalankan perintah `helm upgrade --install` pada bagian **Gunakan image di Helm**. Perhatian: chart mengelola PVC MySQL; uninstall dapat menghapus PVC dan data database, tergantung storage provider. Backup data terlebih dahulu jika ingin menyimpannya.

## Jika gagal

- `docker: error during connect`: pastikan Docker Desktop atau Docker Engine sedang berjalan.
- `denied` saat push: pastikan sudah login dan username pada nama image benar.
- Status Pod `ImagePullBackOff`: periksa nama image dan tag di perintah Helm, lalu pastikan repository dapat diakses oleh cluster.
- `docker build` tidak menemukan folder: jalankan perintah dari folder utama project.

Image lokal di komputer pembuat tidak otomatis tersedia di node controlplane. Karena itu image perlu di-push ke registry yang dapat dijangkau cluster. Nilai image default chart dan kredensial demonya ditujukan untuk percobaan; jangan gunakan konfigurasi tersebut untuk production.


helm upgrade --install pembayaran ./helm/pembayaran \
  --namespace pembayaran --create-namespace \
  --set backend.image=yoyox910/pembayaran-backend:1.1 \
  --set frontend.image=yoyox910/pembayaran-frontend:1.1