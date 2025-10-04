import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './LeafletMap.css';

// Fix default markers issue in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icons for shipper and delivery location
const shipperIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#3B82F6" width="24" height="24">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
      <circle cx="12" cy="9" r="1.5" fill="white"/>
    </svg>
  `),
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30]
});

const deliveryIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#EF4444" width="24" height="24">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
      <path d="M10 8h4v2h-4z" fill="white"/>
      <path d="M10 10h4v2h-4z" fill="white"/>
    </svg>
  `),
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30]
});

// Component to handle map bounds and center updates
const MapController = ({ shipperLocation, deliveryLocation, hasLocations }) => {
  const map = useMap();

  useEffect(() => {
    if (hasLocations && shipperLocation && deliveryLocation) {
      // If both locations exist, fit bounds to show both
      const bounds = L.latLngBounds([
        [shipperLocation.latitude, shipperLocation.longitude],
        [deliveryLocation.lat, deliveryLocation.lng]
      ]);
      map.fitBounds(bounds, { padding: [20, 20] });
    } else if (shipperLocation) {
      // If only shipper location, center on shipper
      map.setView([shipperLocation.latitude, shipperLocation.longitude], 14);
    } else if (deliveryLocation) {
      // If only delivery location, center on delivery
      map.setView([deliveryLocation.lat, deliveryLocation.lng], 14);
    }
  }, [map, shipperLocation, deliveryLocation, hasLocations]);

  return null;
};

const OSMMap = ({ 
    shipperLocation, 
    deliveryAddress, 
    center = { lat: 10.77205, lng: 106.69583 }, // TP.HCM default
    zoom = 13,
    height = "300px" 
}) => {
    const [deliveryLocation, setDeliveryLocation] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    // Geocode delivery address to get coordinates
    useEffect(() => {
        const geocodeAddress = async () => {
            if (!deliveryAddress || !deliveryAddress.street) return;

            setIsLoading(true);
            try {
                const fullAddress = `${deliveryAddress.street}, ${deliveryAddress.city}, ${deliveryAddress.state}`;
                
                // Use Nominatim (OpenStreetMap's geocoding service)
                const response = await fetch(
                    `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fullAddress)}&limit=1`
                );
                
                if (!response.ok) {
                    throw new Error('Geocoding service unavailable');
                }
                
                const data = await response.json();
                
                if (data && data.length > 0) {
                    setDeliveryLocation({
                        lat: parseFloat(data[0].lat),
                        lng: parseFloat(data[0].lon),
                        address: fullAddress
                    });
                } else {
                    console.warn('No geocoding results found for address:', fullAddress);
                }
            } catch (err) {
                console.error('Geocoding error:', err);
                setError('Không thể xác định vị trí địa chỉ giao hàng');
            } finally {
                setIsLoading(false);
            }
        };

        geocodeAddress();
    }, [deliveryAddress]);

    // Determine map center
    const getMapCenter = () => {
        if (shipperLocation && shipperLocation.latitude && shipperLocation.longitude) {
            return [shipperLocation.latitude, shipperLocation.longitude];
        }
        if (deliveryLocation) {
            return [deliveryLocation.lat, deliveryLocation.lng];
        }
        return [center.lat, center.lng];
    };

    const hasLocations = (shipperLocation?.latitude && shipperLocation?.longitude) || deliveryLocation;

    if (error) {
        return (
            <div 
                className="flex items-center justify-center bg-red-50 border border-red-200 rounded-lg text-red-600"
                style={{ height }}
            >
                <div className="text-center">
                    <div className="text-2xl mb-2">⚠️</div>
                    <p className="text-sm">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative" style={{ height }}>
            {isLoading && (
                <div className="absolute top-2 right-2 z-[1000] bg-white rounded-lg p-2 shadow-lg">
                    <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        <span className="text-xs text-gray-600">Đang tải địa chỉ...</span>
                    </div>
                </div>
            )}
            
            <MapContainer
                center={getMapCenter()}
                zoom={zoom}
                style={{ height: '100%', width: '100%' }}
                className="rounded-lg"
            >
                {/* OpenStreetMap tiles */}
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Map controller for auto-centering */}
                <MapController 
                    shipperLocation={shipperLocation}
                    deliveryLocation={deliveryLocation}
                    hasLocations={hasLocations}
                />

                {/* Shipper marker */}
                {shipperLocation && shipperLocation.latitude && shipperLocation.longitude && (
                    <Marker 
                        position={[shipperLocation.latitude, shipperLocation.longitude]}
                        icon={shipperIcon}
                    >
                        <Popup>
                            <div className="p-2">
                                <h4 className="font-semibold text-blue-600 mb-1">📍 Shipper</h4>
                                <p className="text-sm text-gray-600">Vị trí hiện tại</p>
                                {shipperLocation.lastUpdated && (
                                    <p className="text-xs text-gray-500 mt-1">
                                        Cập nhật: {new Date(shipperLocation.lastUpdated).toLocaleString('vi-VN')}
                                    </p>
                                )}
                                {shipperLocation.accuracy && (
                                    <p className="text-xs text-gray-500">
                                        Độ chính xác: ±{shipperLocation.accuracy}m
                                    </p>
                                )}
                            </div>
                        </Popup>
                    </Marker>
                )}

                {/* Delivery location marker */}
                {deliveryLocation && (
                    <Marker 
                        position={[deliveryLocation.lat, deliveryLocation.lng]}
                        icon={deliveryIcon}
                    >
                        <Popup>
                            <div className="p-2">
                                <h4 className="font-semibold text-red-600 mb-1">🏠 Địa chỉ giao hàng</h4>
                                {deliveryAddress && (
                                    <>
                                        <p className="text-sm font-medium">
                                            {deliveryAddress.firstName} {deliveryAddress.lastName}
                                        </p>
                                        <p className="text-xs text-gray-600">{deliveryLocation.address}</p>
                                        {deliveryAddress.phone && (
                                            <p className="text-xs text-gray-600">📞 {deliveryAddress.phone}</p>
                                        )}
                                    </>
                                )}
                            </div>
                        </Popup>
                    </Marker>
                )}
            </MapContainer>

            {/* Info panel */}
            <div className="absolute bottom-2 left-2 z-[1000] bg-white rounded-lg p-2 shadow-lg text-xs">
                <div className="flex items-center gap-4">
                    {shipperLocation?.latitude && shipperLocation?.longitude && (
                        <div className="flex items-center gap-1">
                            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                            <span>Shipper</span>
                        </div>
                    )}
                    {deliveryLocation && (
                        <div className="flex items-center gap-1">
                            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                            <span>Giao hàng</span>
                        </div>
                    )}
                    {!hasLocations && (
                        <span className="text-gray-500">Chưa có thông tin vị trí</span>
                    )}
                </div>
            </div>

            {/* Attribution */}
            <div className="absolute bottom-0 right-0 z-[1000] bg-white bg-opacity-80 px-2 py-1 text-xs text-gray-600 rounded-tl-lg">
                © OpenStreetMap
            </div>
        </div>
    );
};

export default OSMMap;