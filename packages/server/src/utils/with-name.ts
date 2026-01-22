
export function withName<T extends Function>(name: string, target: T, override: boolean = true): T {
    // Check if we should apply the name
    // Functions usually have a 'name' property, so we check if it's 'empty' or if override is on
    if (override || !target.name || target.name === 'anonymous' || target.name === '') {
        Object.defineProperty(target, 'name', {
            value: name,
            configurable: true, // Allows it to be changed again if needed
        });
    }
    return target;
}
