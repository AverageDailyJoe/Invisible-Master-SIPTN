import React, { useState, useEffect } from 'react';

export default function Home() {
    const currentHour = new Date().getHours();
    let greeting;

    if (currentHour < 12) {
        greeting = "Selamat Pagi";
    } else if (currentHour < 18) {
        greeting = "Selamat Siang";
    } else {
        greeting = "Selamat Malam";
    }

    // Array gambar untuk slideshow
    const images = [
        "Slide 1.png",
        "Slide 2.png",
        "Slide 3.png",
    ];

    const [currentIndex, setCurrentIndex] = useState(0);

    // Efek untuk mengganti slide setiap 3 detik
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
        }, 3000); // Ganti slide setiap 3 detik

        return () => clearInterval(interval); // Bersihkan interval saat komponen di-unmount
    }, [images.length]);

    return (
        <div className="flex flex-col items-center justify-center h-screen bg-white-500 text-black p-7">
            <h1 className="text-7xl font-bold mb-6">
                {greeting}
            </h1>
            <p className="text-7lg mb-6">
                Selamat Datang Di Sistem Informasi Penjadwalan dan Pengambilan Hasil Pemeriksaan Sampel TSHN
            </p>

            {/* Slideshow Gambar */}
            <div className="relative w-3/4 h-96 mt-6 overflow-hidden rounded-lg shadow-lg">
                <img
                    src={images[currentIndex]} // Gambar saat ini
                    alt="Slide"
                    className="w-full h-full object-cover transition duration-700"
                />
            </div>
        </div>
    );
}
