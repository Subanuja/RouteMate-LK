/**
 * Place-name directory for RouteMate LK.
 * Coordinates are null because this project does not store surveyed positions.
 * listedStopId points at the existing demonstration timetable only when the
 * place is already one of those stops. It is not a campus or terminal survey.
 */

export type LocationCategory =
  | 'city'
  | 'town'
  | 'bus_terminal'
  | 'railway_station'
  | 'university'
  | 'tourist'
  | 'interchange'

export type DirectoryLocation = {
  id: string
  name: string
  category: LocationCategory
  province: string
  district: string
  coordinates: null
  listedStopId: string | null
}

const city = (
  id: string,
  name: string,
  province: string,
  district: string,
  listedStopId: string | null = null,
): DirectoryLocation => ({
  id,
  name,
  category: 'city',
  province,
  district,
  coordinates: null,
  listedStopId,
})

export const sriLankaLocations: DirectoryLocation[] = [
  city('colombo', 'Colombo', 'Western', 'Colombo', 'colombo-fort'),
  city('dehiwala', 'Dehiwala', 'Western', 'Colombo'),
  city('mount-lavinia', 'Mount Lavinia', 'Western', 'Colombo'),
  city('moratuwa', 'Moratuwa', 'Western', 'Colombo'),
  city('panadura', 'Panadura', 'Western', 'Kalutara'),
  city('kalutara', 'Kalutara', 'Western', 'Kalutara'),
  city('gampaha', 'Gampaha', 'Western', 'Gampaha'),
  city('negombo', 'Negombo', 'Western', 'Gampaha'),
  city('wattala', 'Wattala', 'Western', 'Gampaha'),
  city('kadawatha', 'Kadawatha', 'Western', 'Gampaha'),
  city('kaduwela', 'Kaduwela', 'Western', 'Colombo'),
  city('homagama', 'Homagama', 'Western', 'Colombo'),
  city('maharagama', 'Maharagama', 'Western', 'Colombo'),
  city('kandy', 'Kandy', 'Central', 'Kandy', 'kandy'),
  city('peradeniya', 'Peradeniya', 'Central', 'Kandy'),
  city('matale', 'Matale', 'Central', 'Matale'),
  city('nawalapitiya', 'Nawalapitiya', 'Central', 'Kandy'),
  city('gampola', 'Gampola', 'Central', 'Kandy'),
  city('nuwara-eliya', 'Nuwara Eliya', 'Central', 'Nuwara Eliya'),
  city('hatton', 'Hatton', 'Central', 'Nuwara Eliya'),
  city('galle', 'Galle', 'Southern', 'Galle', 'galle'),
  city('hikkaduwa', 'Hikkaduwa', 'Southern', 'Galle'),
  city('ambalangoda', 'Ambalangoda', 'Southern', 'Galle'),
  city('matara', 'Matara', 'Southern', 'Matara', 'matara'),
  city('weligama', 'Weligama', 'Southern', 'Matara'),
  city('tangalle', 'Tangalle', 'Southern', 'Hambantota'),
  city('hambantota', 'Hambantota', 'Southern', 'Hambantota'),
  city('batticaloa', 'Batticaloa', 'Eastern', 'Batticaloa', 'batticaloa'),
  city('ampara', 'Ampara', 'Eastern', 'Ampara'),
  city('kalmunai', 'Kalmunai', 'Eastern', 'Ampara'),
  city('akkaraipattu', 'Akkaraipattu', 'Eastern', 'Ampara'),
  city('trincomalee', 'Trincomalee', 'Eastern', 'Trincomalee', 'trincomalee'),
  city('kattankudy', 'Kattankudy', 'Eastern', 'Batticaloa'),
  city('jaffna', 'Jaffna', 'Northern', 'Jaffna', 'jaffna'),
  city('kilinochchi', 'Kilinochchi', 'Northern', 'Kilinochchi'),
  city('vavuniya', 'Vavuniya', 'Northern', 'Vavuniya'),
  city('mannar', 'Mannar', 'Northern', 'Mannar'),
  city('mullaitivu', 'Mullaitivu', 'Northern', 'Mullaitivu'),
  city('point-pedro', 'Point Pedro', 'Northern', 'Jaffna'),
  city('anuradhapura', 'Anuradhapura', 'North Central', 'Anuradhapura', 'anuradhapura'),
  city('polonnaruwa', 'Polonnaruwa', 'North Central', 'Polonnaruwa', 'polonnaruwa'),
  city('medawachchiya', 'Medawachchiya', 'North Central', 'Anuradhapura'),
  city('dambulla', 'Dambulla', 'Central', 'Matale', 'dambulla'),
  city('badulla', 'Badulla', 'Uva', 'Badulla', 'badulla'),
  city('bandarawela', 'Bandarawela', 'Uva', 'Badulla'),
  city('ella', 'Ella', 'Uva', 'Badulla', 'ella'),
  city('monaragala', 'Monaragala', 'Uva', 'Monaragala'),
  city('haputale', 'Haputale', 'Uva', 'Badulla'),
  city('ratnapura', 'Ratnapura', 'Sabaragamuwa', 'Ratnapura'),
  city('kegalle', 'Kegalle', 'Sabaragamuwa', 'Kegalle'),
  city('balangoda', 'Balangoda', 'Sabaragamuwa', 'Ratnapura'),
  city('embilipitiya', 'Embilipitiya', 'Sabaragamuwa', 'Ratnapura'),
  city('kurunegala', 'Kurunegala', 'North Western', 'Kurunegala', 'kurunegala'),
  city('puttalam', 'Puttalam', 'North Western', 'Puttalam'),
  city('chilaw', 'Chilaw', 'North Western', 'Puttalam'),
  city('kuliyapitiya', 'Kuliyapitiya', 'North Western', 'Kurunegala'),
]

export const locationProvinces = [...new Set(sriLankaLocations.map((place) => place.province))]
