# Downloads where shops, cafés, garages, banks and the like are, and writes their places into src/cities/<id>/trades.bin: x and z in whole metres, as pairs of int16. tools/trade.mjs decides by them which
# houses have shops at street level and which have flats. From Overture Maps (places: CDLA-Permissive-2.0, those of Foursquare Apache-2.0). Only the places are kept, no names.
#   pip install pyarrow && [CITY_ID=thessaloniki] python tools/fetch-trades.py        a minute
import array, math, os, struct
from pathlib import Path
from overture import rows

CITY = os.environ.get('CITY_ID') or 'athens'
# the same place and scale as in geo.mjs, and what the map covers: west, north, east, south in metres
LAT0, LON0, (WEST, NORTH, EAST, SOUTH) = dict(athens=(37.9755, 23.7348, (-11600, -6850, 5350, 14350)), thessaloniki=(40.6325, 22.9407, (-5350, -6850, 8600, 13850)), patra=(38.24625, 21.73508, (-3350, -10350, 6350, 5100)), larissa=(39.6385, 22.4165, (-4100, -4600, 3600, 5100)), katerini=(40.2713, 22.5088, (-3350, -3600, 8850, 4850)))[CITY]
phi = math.radians(LAT0)
M_LAT = 111132.92 - 559.82 * math.cos(2 * phi) + 1.175 * math.cos(4 * phi)
M_LON = 111412.84 * math.cos(phi) - 93.5 * math.cos(3 * phi)
SURE = 0.35 # below that most of them have closed, or never were
# what stands at street level behind a window or a shutter. Not doctors, lawyers, schools and offices: those are upstairs
STREET = set('''restaurant casual_eatery fast_food_restaurant cafe coffee_shop bar lounge smoothie_juice_bar non_alcoholic_beverage_venue alcoholic_beverage_venue nightlife_venue food_and_drink food_and_beverage_store convenience_store
    warehouse_club_store superstore shopping shopping_mall department_store discount_store specialty_store second_hand_store fashion_and_apparel_store personal_or_beauty_service personal_care_and_beauty_store pharmacy_and_drug_store
    vision_or_eye_care_clinic hardware_home_and_garden_store electronics_store office_supply_store books_music_and_video_store musical_instrument_and_pro_audio_store toys_and_games_store arts_crafts_and_hobby_store flowers_and_gifts_store
    sporting_goods_store gym gaming_venue animal_or_pet_service animal_and_pet_store laundry_service printing_service shipping_or_delivery_service bank_or_credit_union real_estate_service rental_service
    automotive_service vehicle_service vehicle_parts_store vehicle_dealer auto_dealer'''.split())

found = {}
for r in rows('places', 'place', (LON0 + WEST / M_LON, LAT0 - SOUTH / M_LAT, LON0 + EAST / M_LON, LAT0 - NORTH / M_LAT), ['names', 'basic_category', 'confidence', 'operating_status', 'geometry']):
    if r['basic_category'] not in STREET or (r['confidence'] or 0) < SURE or r['operating_status'] not in (None, 'open'): continue
    lon, lat = struct.unpack_from('<dd', r['geometry'], 5)
    x, z = round((lon - LON0) * M_LON), round(-(lat - LAT0) * M_LAT)
    found[(r['names'] or {}).get('primary'), x // 15, z // 15] = x, z # two entries for one shop
out = array.array('h', [v for at in sorted(found.values()) for v in at])
Path(__file__).parent.parent.joinpath('src/cities', CITY, 'trades.bin').write_bytes(out.tobytes())
print(CITY, len(found), 'trades,', len(out) * 2 >> 10, 'KB')
