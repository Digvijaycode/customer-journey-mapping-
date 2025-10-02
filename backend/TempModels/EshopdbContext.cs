using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;

namespace EshopBackend.TempModels;

public partial class EshopdbContext : DbContext
{
    public EshopdbContext(DbContextOptions<EshopdbContext> options)
        : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder
            .UseCollation("utf8mb4_0900_ai_ci")
            .HasCharSet("utf8mb4");

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
