import React, { useEffect, useState } from 'react';
import { GoogleMap, useLoadScript, Marker, InfoWindow } from '@react-google-maps/api';

const libraries: ('places')[] = ['places'];

interface Place {
    name: string;
    vicinity: string;
    geometry: { location: { lat: () => number; lng: () => number } };
}

const NearbyDoctors: React.FC = () => {
    const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [hospitals, setHospitals] = useState<Place[]>([]);
    const [selected, setSelected] = useState<Place | null>(null);

    const { isLoaded } = useLoadScript({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
        libraries,
    });

    useEffect(() => {
        navigator.geolocation.getCurrentPosition(
            (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
            (err) => console.error(err)
        );
    }, []);

    useEffect(() => {
        if (!userLocation || !isLoaded) return;
        const map = new window.google.maps.Map(document.createElement('div'));
        const service = new window.google.maps.places.PlacesService(map);
        service.nearbySearch(
            { location: userLocation, radius: 5000, type: 'hospital' },
            (results, status) => {
                if (status === window.google.maps.places.PlacesServiceStatus.OK && results) {
                    setHospitals(results as unknown as Place[]);
                }
            }
        );
    }, [userLocation, isLoaded]);

    if (!isLoaded) return <div>Loading map...</div>;
    if (!userLocation) return <div>Getting your location...</div>;

    return (
        <div className="flex flex-col gap-4">
            <h2 className="text-xl font-bold text-slate-800">🏥 Nearby Hospitals & Clinics</h2>
            <GoogleMap
                zoom={14}
                center={userLocation}
                mapContainerStyle={{ width: '100%', height: '400px', borderRadius: '12px' }}
            >
                <Marker position={userLocation} label="You" />
                {hospitals.map((h, i) => (
                    <Marker
                        key={i}
                        position={{ lat: h.geometry.location.lat(), lng: h.geometry.location.lng() }}
                        onClick={() => setSelected(h)}
                    />
                ))}
                {selected && (
                    <InfoWindow
                        position={{ lat: selected.geometry.location.lat(), lng: selected.geometry.location.lng() }}
                        onCloseClick={() => setSelected(null)}
                    >
                        <div>
                            <p className="font-bold">{selected.name}</p>
                            <p className="text-sm">{selected.vicinity}</p>
                        </div>
                    </InfoWindow>
                )}
            </GoogleMap>

            <div className="grid grid-cols-1 gap-3 mt-2">
                {hospitals.slice(0, 5).map((h, i) => (
                    <div key={i} className="p-4 bg-white rounded-xl shadow-sm border border-slate-100">
                        <p className="font-semibold text-slate-800">🏥 {h.name}</p>
                        <p className="text-sm text-slate-500">{h.vicinity}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default NearbyDoctors;