import { useEffect, useRef, useState } from 'react';

import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import OSM from 'ol/source/OSM';
import VectorSource from 'ol/source/Vector';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
import Overlay from 'ol/Overlay';
import { fromLonLat } from 'ol/proj';

import { Style, Circle, Fill, Stroke } from 'ol/style';
import 'ol/ol.css';
import './TravelMap.css';

export default function TravelMap({ places = [] }) {
    const mapRef = useRef(null);
    const popupRef = useRef(null);
    const [selectedPlace, setSelectedPlace] = useState(null);

    useEffect(() => {
        if (!mapRef.current) return;

        const features = places
            .filter(place =>
                Number.isFinite(Number(place.lat)) &&
                Number.isFinite(Number(place.lng))
            )
            .map(place => {
                const marker = new Feature({
                    geometry: new Point(
                        fromLonLat([
                            Number(place.lng),
                            Number(place.lat)
                        ])
                    )
                });

                marker.set('place', place);
                return marker;
            });

        const markerSource = new VectorSource({
            features
        });

        const markerLayer = new VectorLayer({
            source: markerSource,
            style: new Style({
                image: new Circle({
                    radius: 8,
                    fill: new Fill({ color: '#2563eb' }),
                    stroke: new Stroke({
                        color: '#ffffff',
                        width: 3
                    })
                })
            })
        });

        const popup = new Overlay({
            element: popupRef.current,
            positioning: 'bottom-center',
            offset: [0, -12],
            autoPan: {
                animation: { duration: 250 }
            }
        });

        const map = new Map({
            target: mapRef.current,
            layers: [
                new TileLayer({
                    source: new OSM()
                }),
                markerLayer
            ],
            overlays: [popup],
            view: new View({
                center: fromLonLat([20, 25]),
                zoom: 2
            })
        });

        map.on('singleclick', event => {
            const feature = map.forEachFeatureAtPixel(
                event.pixel,
                item => item
            );

            if (feature) {
                const place = feature.get('place');

                setSelectedPlace(place);
                popup.setPosition(event.coordinate);
            } else {
                setSelectedPlace(null);
                popup.setPosition(undefined);
            }
        });

        return () => {
            map.setTarget(undefined);
        };
    }, [places]);

    return (
        <section className="travel-map">
            <h3>Карта путешествий</h3>

            <div className="map-wrapper">
                <div
                    ref={mapRef}
                    className="map-container"
                />

                <div
                    ref={popupRef}
                    className="map-popup"
                >
                    {selectedPlace && (
                        <>
                            <button
                                className="popup-close"
                                onClick={() => {
                                    setSelectedPlace(null);
                                }}
                            >
                                ×
                            </button>

                            <h4>{selectedPlace.name}</h4>
                            <p>{selectedPlace.country}</p>
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}
