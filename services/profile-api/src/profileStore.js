const TABLE = 'user_profiles';

/** Reads and writes profiles in Supabase, always scoped to one Clerk user. */
function createProfileStore(supabase) {
  return {
    async findByClerkId(clerkId) {
      const { data, error } = await supabase
        .from(TABLE)
        .select('*')
        .eq('clerk_id', clerkId)
        .maybeSingle();

      if (error) throw error;
      return data;
    },

    async save(profile) {
      const { data, error } = await supabase
        .from(TABLE)
        .upsert(profile, { onConflict: 'clerk_id' })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
  };
}

module.exports = { createProfileStore };
