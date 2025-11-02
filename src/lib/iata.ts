
const iataCodes = [
    { city: 'Mumbai', code: 'BOM' },
    { city: 'Delhi', code: 'DEL' },
    { city: 'Bengaluru', code: 'BLR' },
    { city: 'Bangalore', code: 'BLR' },
    { city: 'Goa', code: 'GOI' },
    { city: 'Chennai', code: 'MAA' },
    { city: 'Kolkata', code: 'CCU' },
    { city: 'Hyderabad', code: 'HYD' },
    { city: 'Pune', code: 'PNQ' },
    { city: 'Ahmedabad', code: 'AMD' },
    { city: 'Jaipur', code: 'JAI' },
    { city: 'Lucknow', code: 'LKO' },
    { city: 'Kochi', code: 'COK' },
    { city: 'Cochin', code: 'COK' },
    { city: 'Guwahati', code: 'GAU' },
    { city: 'Amritsar', code: 'ATQ' },
    { city: 'Varanasi', code: 'VNS' },
    { city: 'Srinagar', code: 'SXR' },
    { city: 'Patna', code: 'PAT' },
    { city: 'Indore', code: 'IDR' },
    { city: 'Bhopal', code: 'BHO' },
    { city: 'Nagpur', code: 'NAG' },
    { city: 'Udaipur', code: 'UDR' },
    { city: 'Jodhpur', code: 'JDH' }
];

export function findIataCode(location: string): string | null {
    if (!location) return null;
    const lowerCaseLocation = location.toLowerCase();
    const found = iataCodes.find(item => lowerCaseLocation.includes(item.city.toLowerCase()));
    return found ? found.code : null;
}
